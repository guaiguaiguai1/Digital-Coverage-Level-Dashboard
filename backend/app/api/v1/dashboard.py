from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.models.base import Base as BaseModel
from app.models.module import Module, BaseModuleData
from app.models.alert import Alert
from app.models.review import StepReview
from app.schemas.dashboard import (
    OverviewResponse, HeatmapItem, TrendItem, RankItem,
    BaseDetailResponse, BaseModuleCoverage,
)

router = APIRouter(prefix="/dashboard", tags=["看板数据"])


@router.get("/overview", response_model=OverviewResponse, summary="首页总览数据")
def get_overview(month: str = Query("2026-05", description="月份：YYYY-MM"), db: Session = Depends(get_db)):
    # Get all base module data for the month
    data = db.query(BaseModuleData).filter(BaseModuleData.year_month == month).all()

    if not data:
        return OverviewResponse(
            overall_rate=0, longshan_avg=0, xingtuo_avg=0,
            rejected_steps=0, alert_count=0, total_bases=0,
            total_modules=0, reviewed_bases=0,
        )

    # Calculate overall rate
    total_steps = sum(d.total_steps for d in data)
    covered_steps = sum(d.covered_steps for d in data)
    overall_rate = round(covered_steps / total_steps * 100, 2) if total_steps > 0 else 0

    # Calculate by base type
    bases = {b.id: b for b in db.query(BaseModel).all()}
    longshan_data = [d for d in data if bases.get(d.base_id) and bases[d.base_id].base_type == "龙山基地"]
    xingtuo_data = [d for d in data if bases.get(d.base_id) and bases[d.base_id].base_type == "新拓基地"]

    longshan_total = sum(d.total_steps for d in longshan_data)
    longshan_covered = sum(d.covered_steps for d in longshan_data)
    longshan_avg = round(longshan_covered / longshan_total * 100, 2) if longshan_total > 0 else 0

    xingtuo_total = sum(d.total_steps for d in xingtuo_data)
    xingtuo_covered = sum(d.covered_steps for d in xingtuo_data)
    xingtuo_avg = round(xingtuo_covered / xingtuo_total * 100, 2) if xingtuo_total > 0 else 0

    # Count rejected steps
    rejected = db.query(func.count(StepReview.id)).filter(
        StepReview.year_month == month,
        StepReview.review_status == "rejected",
    ).scalar() or 0

    # Count active alerts
    alert_count = db.query(func.count(Alert.id)).filter(Alert.is_resolved == False).scalar() or 0

    # Count reviewed bases
    reviewed_bases = len(set(d.base_id for d in data if d.status in ("reviewed", "published")))
    total_bases = db.query(func.count(BaseModel.id)).scalar() or 0
    total_modules = db.query(func.count(Module.id)).scalar() or 0

    return OverviewResponse(
        overall_rate=overall_rate,
        longshan_avg=longshan_avg,
        xingtuo_avg=xingtuo_avg,
        rejected_steps=rejected,
        alert_count=alert_count,
        total_bases=total_bases,
        total_modules=total_modules,
        reviewed_bases=reviewed_bases,
    )


@router.get("/heatmap", response_model=list[HeatmapItem], summary="热力图数据")
def get_heatmap(month: str = Query("2026-05"), db: Session = Depends(get_db)):
    data = (
        db.query(BaseModuleData, BaseModel, Module)
        .join(BaseModel, BaseModuleData.base_id == BaseModel.id)
        .join(Module, BaseModuleData.module_id == Module.id)
        .filter(BaseModuleData.year_month == month)
        .all()
    )

    return [
        HeatmapItem(
            base_name=b.name, base_code=b.code,
            module_name=m.name, module_code=m.code,
            coverage_rate=float(d.coverage_rate or 0),
            total_steps=d.total_steps, covered_steps=d.covered_steps,
        )
        for d, b, m in data
    ]


@router.get("/rank", response_model=list[RankItem], summary="基地覆盖率排名")
def get_rank(month: str = Query("2026-05"), db: Session = Depends(get_db)):
    bases = db.query(BaseModel).all()
    result = []

    for base in bases:
        data = (
            db.query(
                func.sum(BaseModuleData.total_steps).label("total"),
                func.sum(BaseModuleData.covered_steps).label("covered"),
            )
            .filter(BaseModuleData.base_id == base.id, BaseModuleData.year_month == month)
            .first()
        )
        total = int(data.total or 0)
        covered = int(data.covered or 0)
        rate = round(covered / total * 100, 2) if total > 0 else 0

        result.append(RankItem(
            base_name=base.name, base_code=base.code,
            base_type=base.base_type,
            coverage_rate=rate, total_steps=total, covered_steps=covered,
        ))

    result.sort(key=lambda x: x.coverage_rate, reverse=True)
    return result


@router.get("/trend", response_model=list[TrendItem], summary="趋势数据")
def get_trend(
    base_id: int | None = Query(None),
    months: int = Query(6, description="最近N个月"),
    db: Session = Depends(get_db),
):
    # Get available months
    month_rows = (
        db.query(BaseModuleData.year_month)
        .distinct()
        .order_by(BaseModuleData.year_month.desc())
        .limit(months)
        .all()
    )
    month_list = sorted([r[0] for r in month_rows])

    if not month_list:
        return []

    bases = db.query(BaseModel).all()
    if base_id:
        bases = [b for b in bases if b.id == base_id]

    result = []
    for base in bases:
        rates = []
        for month in month_list:
            data = (
                db.query(
                    func.sum(BaseModuleData.total_steps),
                    func.sum(BaseModuleData.covered_steps),
                )
                .filter(BaseModuleData.base_id == base.id, BaseModuleData.year_month == month)
                .first()
            )
            total = int(data[0] or 0)
            covered = int(data[1] or 0)
            rate = round(covered / total * 100, 2) if total > 0 else 0
            rates.append(rate)

        result.append(TrendItem(
            base_name=base.name, base_code=base.code,
            months=month_list, rates=rates,
        ))

    return result


@router.get("/bases/{base_id}", response_model=BaseDetailResponse, summary="基地详情")
def get_base_detail(
    base_id: int,
    month: str = Query("2026-05"),
    db: Session = Depends(get_db),
):
    base = db.query(BaseModel).filter(BaseModel.id == base_id).first()
    if not base:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="基地不存在")

    # Get module data
    data = (
        db.query(BaseModuleData, Module)
        .join(Module, BaseModuleData.module_id == Module.id)
        .filter(BaseModuleData.base_id == base_id, BaseModuleData.year_month == month)
        .all()
    )

    modules = []
    total_steps = 0
    covered_steps = 0

    for d, m in data:
        modules.append(BaseModuleCoverage(
            module_name=m.name, module_code=m.code,
            total_steps=d.total_steps, covered_steps=d.covered_steps,
            coverage_rate=float(d.coverage_rate or 0),
        ))
        total_steps += d.total_steps
        covered_steps += d.covered_steps

    overall_rate = round(covered_steps / total_steps * 100, 2) if total_steps > 0 else 0

    # Calculate month change
    month_parts = month.split("-")
    prev_month = f"{month_parts[0]}-{int(month_parts[1]) - 1:02d}" if int(month_parts[1]) > 1 else None
    month_change = None

    if prev_month:
        prev_data = (
            db.query(
                func.sum(BaseModuleData.total_steps),
                func.sum(BaseModuleData.covered_steps),
            )
            .filter(BaseModuleData.base_id == base_id, BaseModuleData.year_month == prev_month)
            .first()
        )
        prev_total = int(prev_data[0] or 0)
        prev_covered = int(prev_data[1] or 0)
        prev_rate = round(prev_covered / prev_total * 100, 2) if prev_total > 0 else 0
        month_change = round(overall_rate - prev_rate, 2)

    return BaseDetailResponse(
        base_name=base.name, base_code=base.code,
        base_type=base.base_type,
        overall_rate=overall_rate,
        total_steps=total_steps, covered_steps=covered_steps,
        modules=sorted(modules, key=lambda x: x.coverage_rate, reverse=True),
        month_change=month_change,
    )
