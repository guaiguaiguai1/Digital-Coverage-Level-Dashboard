from sqlalchemy import Column, Integer, String, DateTime, func
from sqlalchemy.orm import relationship
from app.core.database import Base as DBBase


class Base(DBBase):
    __tablename__ = "bases"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), nullable=False, comment="基地名称")
    code = Column(String(20), nullable=False, unique=True, comment="基地编码")
    base_type = Column(String(20), nullable=False, comment="基地类型：龙山基地/新拓基地/空调基地")
    status = Column(String(20), default="active", comment="状态：active/inactive/lagging")
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    reviews = relationship("StepReview", back_populates="base")
    alerts = relationship("Alert", back_populates="base")
    task_progress = relationship("TaskProgress", back_populates="base")
