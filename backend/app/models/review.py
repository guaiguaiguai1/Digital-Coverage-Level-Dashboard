from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class StepReview(Base):
    __tablename__ = "step_reviews"

    id = Column(Integer, primary_key=True, index=True)
    base_id = Column(Integer, ForeignKey("bases.id"), nullable=False)
    module_id = Column(Integer, ForeignKey("modules.id"), nullable=False)
    year_month = Column(String(7), nullable=False)
    step_name = Column(String(200), nullable=False, comment="工步名称")
    sub_module = Column(String(100), comment="子板块")
    system_name = Column(String(100), comment="系统名称：PDA/ERP/MES等")
    system_type = Column(String(50), comment="系统应用方式")
    function_desc = Column(Text, comment="功能描述")
    content_desc = Column(Text, comment="工作内容描述")
    responsible_unit = Column(String(50), comment="责任单位")
    job_role = Column(String(50), comment="工作岗位")
    headcount = Column(Integer, comment="在岗人数")
    work_hours = Column(String(20), comment="工作工时")
    evidence_url = Column(Text, comment="系统证明材料URL")
    review_status = Column(String(20), default="pending", comment="pending/approved/rejected/rectifying")
    review_comment = Column(Text, comment="审核意见")
    reject_reason = Column(Text, comment="不通过原因分类")
    reviewer_id = Column(Integer, ForeignKey("users.id"))
    reviewed_at = Column(DateTime)
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    base = relationship("Base", back_populates="reviews")
    module = relationship("Module", back_populates="reviews")
    logs = relationship("StepReviewLog", back_populates="review", order_by="StepReviewLog.created_at")


class StepReviewLog(Base):
    __tablename__ = "step_review_logs"

    id = Column(Integer, primary_key=True, index=True)
    review_id = Column(Integer, ForeignKey("step_reviews.id"), nullable=False)
    action = Column(String(20), nullable=False, comment="submit/approve/reject/rectify/re_review")
    operator_id = Column(Integer, ForeignKey("users.id"))
    comment = Column(Text)
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    review = relationship("StepReview", back_populates="logs")
