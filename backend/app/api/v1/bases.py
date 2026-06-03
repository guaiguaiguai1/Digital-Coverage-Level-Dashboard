from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.base import Base as BaseModel

router = APIRouter(prefix="/bases", tags=["基地管理"])


@router.get("", summary="获取基地列表")
def get_bases(db: Session = Depends(get_db)):
    bases = db.query(BaseModel).order_by(BaseModel.id).all()
    return [
        {
            "id": b.id, "name": b.name, "code": b.code,
            "base_type": b.base_type, "status": b.status,
        }
        for b in bases
    ]


@router.get("/{base_id}", summary="获取基地详情")
def get_base(base_id: int, db: Session = Depends(get_db)):
    base = db.query(BaseModel).filter(BaseModel.id == base_id).first()
    if not base:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="基地不存在")
    return {
        "id": base.id, "name": base.name, "code": base.code,
        "base_type": base.base_type, "status": base.status,
    }
