from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.task import Task, TaskProgress
from app.models.base import Base as BaseModel

router = APIRouter(prefix="/tasks", tags=["七大任务"])


@router.get("", summary="获取任务列表")
def get_tasks(db: Session = Depends(get_db)):
    tasks = db.query(Task).order_by(Task.task_code).all()
    return [
        {"id": t.id, "task_code": t.task_code, "task_name": t.task_name, "description": t.description}
        for t in tasks
    ]


@router.get("/progress", summary="获取任务进度")
def get_task_progress(base_id: int | None = Query(None), db: Session = Depends(get_db)):
    query = db.query(TaskProgress, Task, BaseModel).join(
        Task, TaskProgress.task_id == Task.id
    ).join(
        BaseModel, TaskProgress.base_id == BaseModel.id
    )

    if base_id:
        query = query.filter(TaskProgress.base_id == base_id)

    results = query.order_by(Task.task_code, BaseModel.name).all()

    return [
        {
            "task_code": t.task_code, "task_name": t.task_name,
            "base_name": b.name, "base_code": b.code,
            "status": p.status, "progress_pct": p.progress_pct,
            "start_date": str(p.start_date) if p.start_date else None,
            "target_date": str(p.target_date) if p.target_date else None,
            "completed_date": str(p.completed_date) if p.completed_date else None,
            "notes": p.notes,
        }
        for p, t, b in results
    ]
