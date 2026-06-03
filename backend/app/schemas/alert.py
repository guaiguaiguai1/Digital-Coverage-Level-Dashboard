from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AlertResponse(BaseModel):
    id: int
    alert_type: str
    severity: str
    base_id: Optional[int] = None
    module_id: Optional[int] = None
    year_month: Optional[str] = None
    title: str
    message: str
    is_resolved: bool
    resolved_at: Optional[datetime] = None
    created_at: datetime
    base_name: Optional[str] = None
    module_name: Optional[str] = None

    class Config:
        from_attributes = True


class AlertResolve(BaseModel):
    is_resolved: bool = True


class AlertRuleConfig(BaseModel):
    alert_type: str
    severity: str
    condition: str
    message_template: str
    enabled: bool = True
