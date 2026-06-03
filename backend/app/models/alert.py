from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    alert_type = Column(String(50), nullable=False, comment="coverage_drop/submit_overdue/review_overdue/headquarter_managed")
    severity = Column(String(10), nullable=False, comment="critical/warning/info")
    base_id = Column(Integer, ForeignKey("bases.id"))
    module_id = Column(Integer, ForeignKey("modules.id"))
    year_month = Column(String(7))
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    is_resolved = Column(Boolean, default=False)
    resolved_at = Column(DateTime)
    created_at = Column(DateTime, server_default=func.now())

    # Relationships
    base = relationship("Base", back_populates="alerts")
    module = relationship("Module", back_populates="alerts")
