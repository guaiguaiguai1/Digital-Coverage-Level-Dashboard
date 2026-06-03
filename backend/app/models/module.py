from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func, Numeric
from sqlalchemy.orm import relationship
from app.core.database import Base


class Module(Base):
    __tablename__ = "modules"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), nullable=False, comment="板块名称")
    code = Column(String(20), nullable=False, unique=True, comment="板块编码")
    sort_order = Column(Integer, nullable=False, comment="排序")
    description = Column(Text, comment="板块描述")

    # Relationships
    reviews = relationship("StepReview", back_populates="module")
    alerts = relationship("Alert", back_populates="module")


class BaseModuleData(Base):
    __tablename__ = "base_module_data"

    id = Column(Integer, primary_key=True, index=True)
    base_id = Column(Integer, ForeignKey("bases.id"), nullable=False)
    module_id = Column(Integer, ForeignKey("modules.id"), nullable=False)
    year_month = Column(String(7), nullable=False, comment="月份：2026-05")
    total_steps = Column(Integer, nullable=False, default=0, comment="标准工步数")
    covered_steps = Column(Integer, nullable=False, default=0, comment="数字化覆盖工步数")
    coverage_rate = Column(Numeric(5, 2), comment="覆盖率百分比")
    submitted_at = Column(DateTime)
    reviewed_at = Column(DateTime)
    status = Column(String(20), default="draft", comment="draft/submitted/reviewed/published")
