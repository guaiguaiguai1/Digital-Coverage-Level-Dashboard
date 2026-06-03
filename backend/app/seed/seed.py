"""
Seed script to populate the database with realistic data for the Digital Coverage Dashboard.
Based on real business data from the industrial products division.
"""
import random
from datetime import datetime, date, timedelta
from sqlalchemy.orm import Session
from app.core.database import engine, SessionLocal, Base
from app.core.security import get_password_hash
from app.models.base import Base as BaseModel
from app.models.module import Module, BaseModuleData
from app.models.user import User
from app.models.review import StepReview, StepReviewLog
from app.models.alert import Alert
from app.models.task import Task, TaskProgress
from app.models.report import MonthlyReport

# ---- Base Data ----
BASES_DATA = [
    {"name": "凌达格力", "code": "LD", "base_type": "龙山基地", "status": "active"},
    {"name": "凯邦格力", "code": "KB", "base_type": "龙山基地", "status": "active"},
    {"name": "电工格力", "code": "DG", "base_type": "龙山基地", "status": "active"},
    {"name": "新元格力", "code": "XY", "base_type": "龙山基地", "status": "active"},
    {"name": "巴西格力", "code": "BX", "base_type": "龙山基地", "status": "lagging"},
    {"name": "芜湖精密", "code": "WH", "base_type": "新拓基地", "status": "active"},
    {"name": "武安精密", "code": "WA", "base_type": "新拓基地", "status": "active"},
    {"name": "新材料", "code": "XC", "base_type": "新拓基地", "status": "active"},
    {"name": "再生资源", "code": "ZS", "base_type": "新拓基地", "status": "active"},
]

MODULES_DATA = [
    {"name": "能源管理", "code": "ENERGY", "sort_order": 1, "description": "能源消耗监控、配电管理、能耗分析"},
    {"name": "环境安全", "code": "SAFETY", "sort_order": 2, "description": "环境监测、安全管理、应急预案"},
    {"name": "物流仓储", "code": "LOGISTICS", "sort_order": 3, "description": "入库上架、出库拣选、库存盘点"},
    {"name": "人力管理", "code": "HR", "sort_order": 4, "description": "人员档案、考勤管理、培训管理"},
    {"name": "质量管理", "code": "QUALITY", "sort_order": 5, "description": "来料检验、过程检验、成品检验"},
    {"name": "设备管理", "code": "EQUIPMENT", "sort_order": 6, "description": "设备台账、维修保养、备件管理"},
    {"name": "工艺新品", "code": "PROCESS", "sort_order": 7, "description": "工艺路线、新品开发、BOM管理"},
    {"name": "计划及资源", "code": "PLANNING", "sort_order": 8, "description": "生产计划、物料需求、产能规划"},
    {"name": "厂房园区管理", "code": "CAMPUS", "sort_order": 9, "description": "厂房设施、园区安防、物业管理"},
    {"name": "办公行政后勤", "code": "ADMIN", "sort_order": 10, "description": "公文管理、会议管理、车辆管理"},
    {"name": "制造过程管理", "code": "MANUFACTURING", "sort_order": 11, "description": "生产排程、工序管理、报工管理"},
]

# Standard steps per module (based on the real data from the document)
STANDARD_STEPS = {
    "ENERGY": [
        ("配电管理", "市电一、二级", "线路图", "配电系统监控"),
        ("配电管理", "市电一、二级", "运行数据", "能耗数据采集"),
        ("配电管理", "动力设备", "能耗分析", "能耗趋势分析"),
        ("能源消耗", "水电气", "抄表管理", "自动抄表系统"),
        ("能源消耗", "水电气", "费用核算", "能源费用核算"),
        ("能源消耗", "节能管理", "节能方案", "节能措施跟踪"),
        ("能源监控", "实时监控", "预警管理", "能耗异常预警"),
        ("能源监控", "实时监控", "数据报表", "能耗统计报表"),
        ("碳排放管理", "碳核算", "排放统计", "碳排放计算"),
        ("碳排放管理", "碳核算", "减排方案", "减排措施跟踪"),
    ],
    "SAFETY": [
        ("安全巡检", "日常巡检", "巡检计划", "巡检任务分配"),
        ("安全巡检", "日常巡检", "巡检记录", "巡检结果记录"),
        ("安全巡检", "隐患管理", "隐患排查", "隐患登记跟踪"),
        ("安全培训", "培训计划", "培训记录", "培训档案管理"),
        ("安全培训", "培训计划", "考核管理", "培训考核评估"),
        ("应急管理", "应急预案", "预案管理", "应急预案维护"),
        ("应急管理", "应急预案", "演练管理", "应急演练记录"),
        ("环境监测", "排放监测", "数据采集", "排放数据采集"),
        ("环境监测", "排放监测", "超标预警", "排放超标预警"),
        ("职业健康", "体检管理", "体检档案", "员工体检记录"),
    ],
    "LOGISTICS": [
        ("入库管理", "采购入库", "到货确认", "到货信息登记"),
        ("入库管理", "采购入库", "质量检验", "来料检验记录"),
        ("入库管理", "采购入库", "上架入库", "库位分配上架"),
        ("出库管理", "生产领料", "领料申请", "领料单生成"),
        ("出库管理", "生产领料", "拣选出库", "拣选确认出库"),
        ("库存管理", "日常管理", "库存盘点", "盘点任务管理"),
        ("库存管理", "日常管理", "库存调拨", "库间调拨管理"),
        ("库存管理", "日常管理", "安全库存", "库存预警管理"),
        ("配送管理", "厂内配送", "配送计划", "配送任务排程"),
        ("配送管理", "厂内配送", "配送执行", "配送过程跟踪"),
    ],
    "HR": [
        ("人员档案", "员工信息", "入职管理", "入职手续办理"),
        ("人员档案", "员工信息", "档案维护", "员工档案更新"),
        ("考勤管理", "日常考勤", "打卡管理", "考勤打卡记录"),
        ("考勤管理", "日常考勤", "请假管理", "请假审批流程"),
        ("考勤管理", "日常考勤", "加班管理", "加班申请审批"),
        ("培训管理", "培训计划", "计划制定", "年度培训计划"),
        ("培训管理", "培训计划", "培训实施", "培训过程管理"),
        ("培训管理", "培训计划", "效果评估", "培训效果评价"),
        ("绩效管理", "绩效考核", "指标设定", "KPI指标设定"),
        ("绩效管理", "绩效考核", "考核评估", "绩效评分管理"),
    ],
    "QUALITY": [
        ("来料检验", "IQC", "检验计划", "来料检验方案"),
        ("来料检验", "IQC", "检验执行", "来料检验记录"),
        ("来料检验", "IQC", "不合格处理", "来料不合格处置"),
        ("过程检验", "IPQC", "首件检验", "首件确认记录"),
        ("过程检验", "IPQC", "巡检管理", "过程巡检记录"),
        ("过程检验", "IPQC", "SPC分析", "统计过程控制"),
        ("成品检验", "OQC", "出货检验", "成品出货检验"),
        ("成品检验", "OQC", "型式试验", "型式试验管理"),
        ("质量追溯", "追溯管理", "批次追溯", "批次追溯查询"),
        ("质量追溯", "追溯管理", "不合格追溯", "不合格品追溯"),
    ],
    "EQUIPMENT": [
        ("设备台账", "基础信息", "设备档案", "设备信息管理"),
        ("设备台账", "基础信息", "设备变更", "设备变更记录"),
        ("维修管理", "故障维修", "报修管理", "设备报修申请"),
        ("维修管理", "故障维修", "维修执行", "维修工单处理"),
        ("维修管理", "故障维修", "维修验收", "维修完成验收"),
        ("保养管理", "预防保养", "保养计划", "保养计划制定"),
        ("保养管理", "预防保养", "保养执行", "保养任务执行"),
        ("备件管理", "备件库存", "备件采购", "备件采购申请"),
        ("备件管理", "备件库存", "备件领用", "备件领用登记"),
        ("设备效率", "OEE管理", "OEE统计", "设备效率统计"),
    ],
    "PROCESS": [
        ("工艺路线", "工艺管理", "工艺编制", "工艺路线编制"),
        ("工艺路线", "工艺管理", "工艺变更", "工艺变更管理"),
        ("BOM管理", "物料清单", "BOM编制", "BOM创建维护"),
        ("BOM管理", "物料清单", "BOM变更", "BOM变更管理"),
        ("新品开发", "新品项目", "项目立项", "新品项目立项"),
        ("新品开发", "新品项目", "样品制作", "样品制作跟踪"),
        ("新品开发", "新品项目", "试产管理", "试产过程管理"),
        ("工装夹具", "工装管理", "工装台账", "工装信息管理"),
        ("工装夹具", "工装管理", "工装维护", "工装维护记录"),
        ("工艺改善", "持续改善", "改善提案", "工艺改善提案"),
    ],
    "PLANNING": [
        ("生产计划", "主生产计划", "计划编制", "月度计划编制"),
        ("生产计划", "主生产计划", "计划调整", "计划变更管理"),
        ("物料需求", "MRP", "需求计算", "物料需求运算"),
        ("物料需求", "MRP", "采购申请", "采购申请生成"),
        ("产能管理", "产能规划", "产能评估", "产能负荷分析"),
        ("产能管理", "产能规划", "产能调整", "产能调配管理"),
        ("订单管理", "销售订单", "订单接收", "订单信息录入"),
        ("订单管理", "销售订单", "订单跟踪", "订单进度跟踪"),
        ("交期管理", "交期回复", "交期评估", "交期可行性评估"),
        ("交期管理", "交期回复", "交期变更", "交期变更管理"),
    ],
    "CAMPUS": [
        ("厂房管理", "设施管理", "设施台账", "厂房设施登记"),
        ("厂房管理", "设施管理", "维修申请", "设施维修申请"),
        ("厂房管理", "设施管理", "维修验收", "设施维修验收"),
        ("安防管理", "门禁系统", "门禁管理", "门禁权限管理"),
        ("安防管理", "门禁系统", "访客管理", "访客登记管理"),
        ("安防管理", "监控系统", "视频监控", "监控系统管理"),
        ("消防管理", "消防设施", "设施检查", "消防设施检查"),
        ("消防管理", "消防设施", "演练管理", "消防演练管理"),
        ("物业管理", "物业服务", "报修管理", "物业报修处理"),
        ("物业管理", "物业服务", "费用管理", "物业费用管理"),
    ],
    "ADMIN": [
        ("公文管理", "发文管理", "发文审批", "发文审批流程"),
        ("公文管理", "收文管理", "收文登记", "收文登记处理"),
        ("会议管理", "会议室管理", "预约管理", "会议室预约"),
        ("会议管理", "会议室管理", "会议纪要", "会议纪要管理"),
        ("车辆管理", "公务用车", "用车申请", "用车申请审批"),
        ("车辆管理", "公务用车", "车辆调度", "车辆调度管理"),
        ("办公用品", "物资管理", "采购申请", "办公用品采购"),
        ("办公用品", "物资管理", "领用管理", "办公用品领用"),
        ("差旅管理", "出差管理", "出差申请", "出差申请审批"),
        ("差旅管理", "出差管理", "费用报销", "差旅费用报销"),
    ],
    "MANUFACTURING": [
        ("生产排程", "排程管理", "日排程", "日生产排程"),
        ("生产排程", "排程管理", "排程调整", "排程变更管理"),
        ("工序管理", "工序流转", "工序报工", "工序完工报告"),
        ("工序管理", "工序流转", "工序检验", "工序质量检验"),
        ("报工管理", "生产报工", "个人报工", "个人产量报告"),
        ("报工管理", "生产报工", "班组报工", "班组产量汇总"),
        ("在制品管理", "WIP", "在制品跟踪", "WIP状态跟踪"),
        ("在制品管理", "WIP", "在制品盘点", "WIP盘点管理"),
        ("异常管理", "生产异常", "异常报告", "生产异常报告"),
        ("异常管理", "生产异常", "异常处理", "异常处理跟踪"),
    ],
}


def seed_database():
    """Populate the database with realistic seed data."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Check if data already exists
        if db.query(BaseModel).count() > 0:
            print("Database already seeded. Skipping...")
            return

        print("Seeding database...")

        # ---- Create Bases ----
        bases = []
        for bd in BASES_DATA:
            base = BaseModel(**bd)
            db.add(base)
            bases.append(base)
        db.flush()
        print(f"  Created {len(bases)} bases")

        # ---- Create Modules ----
        modules = []
        for md in MODULES_DATA:
            module = Module(**md)
            db.add(module)
            modules.append(module)
        db.flush()
        print(f"  Created {len(modules)} modules")

        # ---- Create Users ----
        admin = User(
            username="admin",
            password_hash=get_password_hash("admin123"),
            display_name="系统管理员",
            email="admin@example.com",
            role="admin",
        )
        db.add(admin)

        reviewer = User(
            username="reviewer",
            password_hash=get_password_hash("reviewer123"),
            display_name="审核员张三",
            email="reviewer@example.com",
            role="reviewer",
        )
        db.add(reviewer)

        base_users = []
        for i, base in enumerate(bases):
            user = User(
                username=f"base_{base.code.lower()}",
                password_hash=get_password_hash(f"{base.code.lower()}123"),
                display_name=f"{base.name}对接人",
                email=f"{base.code.lower()}@example.com",
                role="base_contact",
                base_id=base.id,
            )
            db.add(user)
            base_users.append(user)
        db.flush()
        print(f"  Created {len(base_users) + 2} users")

        # ---- Create BaseModuleData (monthly coverage data) ----
        months = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05"]

        # Realistic coverage patterns per base
        base_coverage_profiles = {
            "LD": {"base_rate": 0.60, "variance": 0.15},  # 凌达 - good
            "KB": {"base_rate": 0.55, "variance": 0.12},  # 凯邦 - good
            "DG": {"base_rate": 0.35, "variance": 0.18},  # 电工 - medium
            "XY": {"base_rate": 0.42, "variance": 0.20},  # 新元 - medium
            "BX": {"base_rate": 0.10, "variance": 0.08},  # 巴西 - lagging
            "WH": {"base_rate": 0.30, "variance": 0.15},  # 芜湖 - developing
            "WA": {"base_rate": 0.15, "variance": 0.10},  # 武安 - developing
            "XC": {"base_rate": 0.25, "variance": 0.12},  # 新材料 - developing
            "ZS": {"base_rate": 0.20, "variance": 0.10},  # 再生资源 - developing
        }

        # Module difficulty (some modules are harder to digitize)
        module_difficulty = {
            "ENERGY": 0.9, "SAFETY": 0.85, "LOGISTICS": 0.95,
            "HR": 0.9, "QUALITY": 0.8, "EQUIPMENT": 0.75,
            "PROCESS": 0.7, "PLANNING": 0.65, "CAMPUS": 0.5,
            "ADMIN": 0.8, "MANUFACTURING": 0.6,
        }

        random.seed(42)  # Reproducible data

        for month_idx, month in enumerate(months):
            for base in bases:
                profile = base_coverage_profiles[base.code]
                # Slight improvement trend over months
                trend_bonus = month_idx * 0.02

                for module in modules:
                    steps = STANDARD_STEPS.get(module.code, [])
                    total_steps = len(steps)
                    if total_steps == 0:
                        total_steps = random.randint(8, 15)

                    difficulty = module_difficulty.get(module.code, 0.7)
                    rate = min(1.0, max(0.0,
                        profile["base_rate"] * difficulty + trend_bonus +
                        random.uniform(-profile["variance"], profile["variance"])
                    ))

                    covered = int(total_steps * rate)

                    data = BaseModuleData(
                        base_id=base.id,
                        module_id=module.id,
                        year_month=month,
                        total_steps=total_steps,
                        covered_steps=covered,
                        coverage_rate=round(covered / total_steps * 100, 2) if total_steps > 0 else 0,
                        submitted_at=datetime(2026, int(month.split("-")[1]), random.randint(15, 20)) if month_idx < 4 else None,
                        status="reviewed" if month_idx < 4 else "draft",
                    )
                    db.add(data)

        db.flush()
        print(f"  Created coverage data for {len(months)} months")

        # ---- Create StepReviews (some sample reviews) ----
        review_count = 0
        for base in bases[:4]:  # Only first 4 bases have reviews
            for module in modules[:5]:  # First 5 modules
                steps = STANDARD_STEPS.get(module.code, [])[:3]
                for step_name in steps:
                    step_name_str = step_name[3] if isinstance(step_name, tuple) else step_name
                    status = random.choice(["approved", "approved", "approved", "rejected", "pending"])
                    review = StepReview(
                        base_id=base.id,
                        module_id=module.id,
                        year_month="2026-05",
                        step_name=step_name_str,
                        sub_module=step_name[0] if isinstance(step_name, tuple) else None,
                        system_name=random.choice(["ERP", "MES", "PDA", "LIOT", "WMS"]),
                        system_type=random.choice(["系统应用", "数据采集", "流程管理"]),
                        function_desc=f"{step_name_str}的数字化管理功能",
                        review_status=status,
                        review_comment="材料清晰，功能对应" if status == "approved" else "截图模糊，无法确认",
                        reject_reason="材料模糊" if status == "rejected" else None,
                        reviewer_id=reviewer.id if status != "pending" else None,
                        reviewed_at=datetime(2026, 5, random.randint(20, 28)) if status != "pending" else None,
                    )
                    db.add(review)
                    db.flush()

                    # Add review log
                    log = StepReviewLog(
                        review_id=review.id,
                        action="submit",
                        operator_id=base_users[bases.index(base)].id,
                        comment="提交工步审核材料",
                    )
                    db.add(log)

                    if status == "approved":
                        log2 = StepReviewLog(
                            review_id=review.id,
                            action="approve",
                            operator_id=reviewer.id,
                            comment="审核通过",
                        )
                        db.add(log2)
                    elif status == "rejected":
                        log2 = StepReviewLog(
                            review_id=review.id,
                            action="reject",
                            operator_id=reviewer.id,
                            comment="截图模糊，请重新提交",
                        )
                        db.add(log2)
                    review_count += 1

        db.flush()
        print(f"  Created {review_count} step reviews")

        # ---- Create Alerts ----
        alerts_data = [
            {"alert_type": "coverage_drop", "severity": "critical", "base_id": bases[3].id, "module_id": modules[4].id,
             "year_month": "2026-05", "title": "新元格力 质量管理 覆盖率下降",
             "message": "新元格力 质量管理 覆盖率下降：52.00% → 41.25%（-10.75%）", "is_resolved": False},
            {"alert_type": "submit_overdue", "severity": "warning", "base_id": bases[4].id, "module_id": None,
             "year_month": "2026-05", "title": "巴西格力 尚未提交5月数据",
             "message": "巴西格力 尚未提交2026年5月覆盖水平数据，已逾期5天", "is_resolved": False},
            {"alert_type": "review_overdue", "severity": "critical", "base_id": bases[2].id, "module_id": modules[5].id,
             "year_month": "2026-05", "title": "电工格力 设备管理 工步整改超期",
             "message": "电工格力 3个工步整改超期，截止日为2026-05-25", "is_resolved": False},
            {"alert_type": "coverage_below_threshold", "severity": "warning", "base_id": bases[6].id, "module_id": modules[0].id,
             "year_month": "2026-05", "title": "武安精密 能源管理 覆盖率低于30%",
             "message": "武安精密 能源管理 覆盖率低于30%阈值：12.50%", "is_resolved": False},
            {"alert_type": "headquarter_managed", "severity": "info", "base_id": bases[7].id, "module_id": modules[8].id,
             "year_month": "2026-05", "title": "新材料 厂房园区管理 总部统管内容缺失",
             "message": "新材料 厂房园区管理 板块标注总部统管，但本单位对接内容缺失", "is_resolved": False},
            {"alert_type": "review_pending", "severity": "warning", "base_id": bases[0].id, "module_id": modules[2].id,
             "year_month": "2026-05", "title": "凌达格力 5个工步等待审核超5个工作日",
             "message": "凌达格力 物流仓储 5个工步已等待审核超过5个工作日", "is_resolved": False},
        ]

        for ad in alerts_data:
            alert = Alert(**ad)
            db.add(alert)

        db.flush()
        print(f"  Created {len(alerts_data)} alerts")

        # ---- Create Tasks (七大建设任务) ----
        tasks_data = [
            {"task_code": "T1", "task_name": "ERP系统全覆盖", "description": "实现ERP系统在所有基地的全面覆盖"},
            {"task_code": "T2", "task_name": "MES系统推广", "description": "在各基地推广MES制造执行系统"},
            {"task_code": "T3", "task_name": "WMS仓储系统", "description": "部署WMS仓储管理系统"},
            {"task_code": "T4", "task_name": "设备IoT联网", "description": "实现关键设备IoT联网监控"},
            {"task_code": "T5", "task_name": "质量追溯系统", "description": "建设全流程质量追溯体系"},
            {"task_code": "T6", "task_name": "数据中台建设", "description": "搭建统一数据中台平台"},
            {"task_code": "T7", "task_name": "智能排产系统", "description": "部署APS智能排产系统"},
        ]

        tasks = []
        for td in tasks_data:
            task = Task(**td)
            db.add(task)
            tasks.append(task)
        db.flush()

        # Task progress per base
        for task in tasks:
            for base in bases:
                progress_pct = random.choice([0, 20, 40, 60, 80, 100])
                status = "not_started" if progress_pct == 0 else (
                    "completed" if progress_pct == 100 else "in_progress"
                )
                tp = TaskProgress(
                    task_id=task.id,
                    base_id=base.id,
                    status=status,
                    progress_pct=progress_pct,
                    start_date=date(2026, 1, 1) if progress_pct > 0 else None,
                    target_date=date(2026, 12, 31),
                    completed_date=date(2026, random.randint(3, 5), random.randint(1, 28)) if status == "completed" else None,
                    notes=f"{base.name}{task.task_name}推进中" if status == "in_progress" else None,
                )
                db.add(tp)

        db.flush()
        print(f"  Created 7 tasks with progress data")

        # ---- Create Monthly Reports ----
        for month in months[:4]:
            report = MonthlyReport(
                year_month=month,
                summary=f"{month}月数字化覆盖水平评审通报",
                content_md=f"# {month}月数字化覆盖水平评审通报\n\n## 概述\n\n本月完成9个基地11个板块的数字化覆盖水平评审工作...",
                total_reviewed=random.randint(200, 400),
                total_approved=random.randint(150, 300),
                total_rejected=random.randint(20, 80),
                published_at=datetime(2026, int(month.split("-")[1]), 28),
                published_by=admin.id,
            )
            db.add(report)

        db.flush()
        print(f"  Created monthly reports")

        db.commit()
        print("✅ Database seeded successfully!")

    except Exception as e:
        db.rollback()
        print(f"❌ Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
