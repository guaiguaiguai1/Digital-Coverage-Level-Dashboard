from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from app.core.database import get_db
from app.models.alert import Alert
from app.models.base import Base as BaseModel
from app.models.module import Module
from app.schemas.alert import AlertResponse, AlertResolve

router = APIRouter(prefix="/alerts", tags=["异常预警"])


@router.get("", response_model=list[AlertResponse], summary="获取预警列表")
def get_alerts(
    alert_type: str | None = Query(None),
    severity: str | None = Query(None),
    is_resolved: bool | None = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(Alert)
    if alert_type:
        query = query.filter(Alert.alert_type == alert_type)
    if severity:
        query = query.filter(Alert.severity == severity)
    if is_resolved is not None:
        query = query.filter(Alert.is_resolved == is_resolved)

    alerts = query.order_by(Alert.created_at.desc()).all()

    bases = {b.id: b.name for b in db.query(BaseModel).all()}
    modules = {m.id: m.name for m in db.query(Module).all()}

    return [
        AlertResponse(
            id=a.id, alert_type=a.alert_type, severity=a.severity,
            base_id=a.base_id, module_id=a.module_id, year_month=a.year_month,
            title=a.title, message=a.message, is_resolved=a.is_resolved,
            resolved_at=a.resolved_at, created_at=a.created_at,
            base_name=bases.get(a.base_id),
            module_name=modules.get(a.module_id),
        )
        for a in alerts
    ]


@router.put("/{alert_id}/resolve", summary="标记预警已解决")
def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="预警不存在")

    alert.is_resolved = True
    alert.resolved_at = datetime.now()
    db.commit()

    return {"message": "预警已解决", "id": alert_id}


@router.get("/rules", summary="获取预警规则配置")
def get_alert_rules():
    return [
        {
            "type": "coverage_drop", "severity": "critical",
            "condition": "本月覆盖率 < 上月覆盖率",
            "template": "{base_name} {module_name} 覆盖率下降：{prev_rate}% → {curr_rate}%",
        },
        {
            "type": "coverage_below_threshold", "severity": "warning",
            "condition": "覆盖率 < 30%",
            "template": "{base_name} {module_name} 覆盖率低于30%阈值：{curr_rate}%",
        },
        {
            "type": "submit_overdue", "severity": "warning",
            "condition": "每月20日后仍未提交本月数据",
            "template": "{base_name} 尚未提交{month}月覆盖水平数据，已逾期{days}天",
        },
        {
            "type": "rectify_overdue", "severity": "critical",
            "condition": "不通过工步超过整改截止日仍未提交整改材料",
            "template": "{base_name} {count}个工步整改超期",
        },
        {
            "type": "headquarter_managed_empty", "severity": "info",
            "condition": "板块标注总部统管但本单位对接内容为空",
            "template": "{base_name} {module_name} 板块标注总部统管，但本单位对接内容缺失",
        },
        {
            "type": "review_pending", "severity": "warning",
            "condition": "已提交工步超过5个工作日未审核",
            "template": "{base_name} {count}个工步已等待审核超过5个工作日",
        },
    ]
