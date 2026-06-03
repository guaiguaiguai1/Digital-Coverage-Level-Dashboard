from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ReviewBase(BaseModel):
    base_id: int
    module_id: int
    year_month: str
    step_name: str
    sub_module: Optional[str] = None
    system_name: Optional[str] = None
    system_type: Optional[str] = None
    function_desc: Optional[str] = None
    content_desc: Optional[str] = None
    responsible_unit: Optional[str] = None
    job_role: Optional[str] = None
    headcount: Optional[int] = None
    work_hours: Optional[str] = None
    evidence_url: Optional[str] = None


class ReviewCreate(ReviewBase):
    pass


class ReviewUpdate(BaseModel):
    review_status: str
    review_comment: Optional[str] = None
    reject_reason: Optional[str] = None


class ReviewResponse(ReviewBase):
    id: int
    review_status: str
    review_comment: Optional[str] = None
    reject_reason: Optional[str] = None
    reviewer_id: Optional[int] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime
    base_name: Optional[str] = None
    module_name: Optional[str] = None

    class Config:
        from_attributes = True


class ReviewLogResponse(BaseModel):
    id: int
    review_id: int
    action: str
    operator_id: Optional[int] = None
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ReviewStatsResponse(BaseModel):
    total: int
    pending: int
    approved: int
    rejected: int
    rectifying: int
