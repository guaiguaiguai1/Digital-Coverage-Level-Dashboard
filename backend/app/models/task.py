from sqlalchemy import Column, Integer, String, Text, Date, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    task_code = Column(String(10), nullable=False, comment="T1~T7")
    task_name = Column(String(100), nullable=False)
    description = Column(Text)

    # Relationships
    progress = relationship("TaskProgress", back_populates="task")


class TaskProgress(Base):
    __tablename__ = "task_progress"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey("tasks.id"), nullable=False)
    base_id = Column(Integer, ForeignKey("bases.id"), nullable=False)
    status = Column(String(20), default="not_started", comment="not_started/in_progress/completed")
    progress_pct = Column(Integer, default=0, comment="进度百分比")
    start_date = Column(Date)
    target_date = Column(Date)
    completed_date = Column(Date)
    notes = Column(Text)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    task = relationship("Task", back_populates="progress")
    base = relationship("Base", back_populates="task_progress")
