from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.models.module import Module, BaseModuleData
from app.models.base import Base as BaseModel

router = APIRouter(prefix="/modules", tags=["板块分析"])


@router.get("", summary="获取板块列表")
def get_modules(db: Session = Depends(get_db)):
    modules = db.query(Module).order_by(Module.sort_order).all()
    return [
        {"id": m.id, "name": m.name, "code": m.code, "sort_order": m.sort_order, "description": m.description}
        for m in modules
    ]


@router.get("/{module_id}/comparison", summary="某板块多基地对比")
def get_module_comparison(
    module_id: int,
    month: str = Query("2026-05"),
    db: Session = Depends(get_db),
):
    data = (
        db.query(BaseModuleData, BaseModel)
        .join(BaseModel, BaseModuleData.base_id == BaseModel.id)
        .filter(BaseModuleData.module_id == module_id, BaseModuleData.year_month == month)
        .all()
    )

    return [
        {
            "base_name": b.name, "base_code": b.code,
            "total_steps": d.total_steps, "covered_steps": d.covered_steps,
            "coverage_rate": float(d.coverage_rate or 0),
        }
        for d, b in data
    ]


@router.get("/{module_id}/steps", summary="某基地某板块工步列表")
def get_module_steps(
    module_id: int,
    base_id: int = Query(...),
    month: str = Query("2026-05"),
    db: Session = Depends(get_db),
):
    from app.models.review import StepReview
    reviews = (
        db.query(StepReview)
        .filter(
            StepReview.module_id == module_id,
            StepReview.base_id == base_id,
            StepReview.year_month == month,
        )
        .all()
    )

    return [
        {
            "id": r.id, "step_name": r.step_name, "sub_module": r.sub_module,
            "system_name": r.system_name, "review_status": r.review_status,
            "review_comment": r.review_comment, "reject_reason": r.reject_reason,
        }
        for r in reviews
    ]
