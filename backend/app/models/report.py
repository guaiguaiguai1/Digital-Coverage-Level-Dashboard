from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from app.core.database import Base


class MonthlyReport(Base):
    __tablename__ = "monthly_reports"

    id = Column(Integer, primary_key=True, index=True)
    year_month = Column(String(7), nullable=False, unique=True)
    summary = Column(Text, comment="摘要")
    content_md = Column(Text, comment="Markdown全文")
    total_reviewed = Column(Integer, comment="审核总数")
    total_approved = Column(Integer, comment="通过数")
    total_rejected = Column(Integer, comment="不通过数")
    published_at = Column(DateTime)
    published_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, server_default=func.now())
