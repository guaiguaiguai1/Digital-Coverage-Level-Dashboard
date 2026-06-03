from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, func
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), nullable=False, unique=True)
    password_hash = Column(String(255), nullable=False)
    display_name = Column(String(50), comment="显示名称")
    email = Column(String(100))
    role = Column(String(20), nullable=False, comment="admin/reviewer/base_contact")
    base_id = Column(Integer, ForeignKey("bases.id"), comment="基地对接人关联基地")
    created_at = Column(DateTime, server_default=func.now())
