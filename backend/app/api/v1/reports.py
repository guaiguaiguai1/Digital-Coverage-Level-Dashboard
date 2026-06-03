from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.report import MonthlyReport

router = APIRouter(prefix="/reports", tags=["月度报告"])


@router.get("", summary="获取报告列表")
def get_reports(db: Session = Depends(get_db)):
    reports = db.query(MonthlyReport).order_by(MonthlyReport.year_month.desc()).all()
    return [
        {
            "id": r.id, "year_month": r.year_month, "summary": r.summary,
            "total_reviewed": r.total_reviewed, "total_approved": r.total_approved,
            "total_rejected": r.total_rejected,
            "published_at": str(r.published_at) if r.published_at else None,
        }
        for r in reports
    ]


@router.get("/{month}", summary="获取月度报告")
def get_report(month: str, db: Session = Depends(get_db)):
    report = db.query(MonthlyReport).filter(MonthlyReport.year_month == month).first()
    if not report:
        raise HTTPException(status_code=404, detail="报告不存在")

    return {
        "id": report.id, "year_month": report.year_month,
        "summary": report.summary, "content_md": report.content_md,
        "total_reviewed": report.total_reviewed,
        "total_approved": report.total_approved,
        "total_rejected": report.total_rejected,
        "published_at": str(report.published_at) if report.published_at else None,
    }


@router.get("/{month}/export", summary="导出报告")
def export_report(month: str, format: str = Query("md"), db: Session = Depends(get_db)):
    report = db.query(MonthlyReport).filter(MonthlyReport.year_month == month).first()
    if not report:
        raise HTTPException(status_code=404, detail="报告不存在")

    if format == "md":
        return PlainTextResponse(
            content=report.content_md or f"# {month}月评审报告\n\n暂无内容",
            media_type="text/markdown",
        )

    return {"message": f"Export format '{format}' not yet supported"}
