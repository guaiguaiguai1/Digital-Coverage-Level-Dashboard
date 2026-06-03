from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime
from app.core.database import get_db
from app.models.review import StepReview, StepReviewLog
from app.models.base import Base as BaseModel
from app.models.module import Module
from app.schemas.review import ReviewCreate, ReviewUpdate, ReviewResponse, ReviewLogResponse, ReviewStatsResponse
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/reviews", tags=["工步审核"])


@router.get("", response_model=list[ReviewResponse], summary="获取审核列表")
def get_reviews(
    base_id: int | None = Query(None),
    module_id: int | None = Query(None),
    status: str | None = Query(None, alias="review_status"),
    month: str | None = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(StepReview)
    if base_id:
        query = query.filter(StepReview.base_id == base_id)
    if module_id:
        query = query.filter(StepReview.module_id == module_id)
    if status:
        query = query.filter(StepReview.review_status == status)
    if month:
        query = query.filter(StepReview.year_month == month)

    reviews = query.order_by(StepReview.created_at.desc()).all()

    bases = {b.id: b.name for b in db.query(BaseModel).all()}
    modules = {m.id: m.name for m in db.query(Module).all()}

    result = []
    for r in reviews:
        item = ReviewResponse(
            id=r.id, base_id=r.base_id, module_id=r.module_id,
            year_month=r.year_month, step_name=r.step_name,
            sub_module=r.sub_module, system_name=r.system_name,
            system_type=r.system_type, function_desc=r.function_desc,
            content_desc=r.content_desc, responsible_unit=r.responsible_unit,
            job_role=r.job_role, headcount=r.headcount, work_hours=r.work_hours,
            evidence_url=r.evidence_url, review_status=r.review_status,
            review_comment=r.review_comment, reject_reason=r.reject_reason,
            reviewer_id=r.reviewer_id, reviewed_at=r.reviewed_at,
            created_at=r.created_at,
            base_name=bases.get(r.base_id),
            module_name=modules.get(r.module_id),
        )
        result.append(item)

    return result


@router.post("", response_model=ReviewResponse, summary="提交工步审核")
def create_review(
    data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    review = StepReview(**data.model_dump())
    review.review_status = "pending"
    db.add(review)
    db.flush()

    # Add log
    log = StepReviewLog(
        review_id=review.id, action="submit",
        operator_id=current_user.id, comment="提交工步审核材料",
    )
    db.add(log)
    db.commit()
    db.refresh(review)

    bases = {b.id: b.name for b in db.query(BaseModel).all()}
    modules = {m.id: m.name for m in db.query(Module).all()}

    return ReviewResponse(
        id=review.id, base_id=review.base_id, module_id=review.module_id,
        year_month=review.year_month, step_name=review.step_name,
        sub_module=review.sub_module, system_name=review.system_name,
        system_type=review.system_type, function_desc=review.function_desc,
        content_desc=review.content_desc, responsible_unit=review.responsible_unit,
        job_role=review.job_role, headcount=review.headcount, work_hours=review.work_hours,
        evidence_url=review.evidence_url, review_status=review.review_status,
        review_comment=review.review_comment, reject_reason=review.reject_reason,
        reviewer_id=review.reviewer_id, reviewed_at=review.reviewed_at,
        created_at=review.created_at,
        base_name=bases.get(review.base_id),
        module_name=modules.get(review.module_id),
    )


@router.put("/{review_id}/approve", summary="审核通过")
def approve_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    review = db.query(StepReview).filter(StepReview.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="审核记录不存在")

    review.review_status = "approved"
    review.reviewer_id = current_user.id
    review.reviewed_at = datetime.now()
    review.review_comment = "审核通过"

    log = StepReviewLog(
        review_id=review.id, action="approve",
        operator_id=current_user.id, comment="审核通过",
    )
    db.add(log)
    db.commit()

    return {"message": "审核通过", "id": review_id}


@router.put("/{review_id}/reject", summary="审核不通过")
def reject_review(
    review_id: int,
    data: ReviewUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    review = db.query(StepReview).filter(StepReview.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="审核记录不存在")

    review.review_status = "rejected"
    review.reviewer_id = current_user.id
    review.reviewed_at = datetime.now()
    review.review_comment = data.review_comment
    review.reject_reason = data.reject_reason

    log = StepReviewLog(
        review_id=review.id, action="reject",
        operator_id=current_user.id, comment=data.review_comment or "审核不通过",
    )
    db.add(log)
    db.commit()

    return {"message": "审核不通过", "id": review_id}


@router.get("/{review_id}/logs", response_model=list[ReviewLogResponse], summary="获取审核日志")
def get_review_logs(review_id: int, db: Session = Depends(get_db)):
    logs = (
        db.query(StepReviewLog)
        .filter(StepReviewLog.review_id == review_id)
        .order_by(StepReviewLog.created_at)
        .all()
    )
    return logs


@router.get("/stats", response_model=ReviewStatsResponse, summary="审核统计")
def get_review_stats(month: str = Query("2026-05"), db: Session = Depends(get_db)):
    total = db.query(func.count(StepReview.id)).filter(StepReview.year_month == month).scalar() or 0
    pending = db.query(func.count(StepReview.id)).filter(
        StepReview.year_month == month, StepReview.review_status == "pending"
    ).scalar() or 0
    approved = db.query(func.count(StepReview.id)).filter(
        StepReview.year_month == month, StepReview.review_status == "approved"
    ).scalar() or 0
    rejected = db.query(func.count(StepReview.id)).filter(
        StepReview.year_month == month, StepReview.review_status == "rejected"
    ).scalar() or 0
    rectifying = db.query(func.count(StepReview.id)).filter(
        StepReview.year_month == month, StepReview.review_status == "rectifying"
    ).scalar() or 0

    return ReviewStatsResponse(
        total=total, pending=pending, approved=approved,
        rejected=rejected, rectifying=rectifying,
    )
