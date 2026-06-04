# 🏭 数字化覆盖水平管理看板

> **Digital Coverage Level Dashboard** — 工业制品板块数字化覆盖水平全栈管理系统

[![CI/CD](https://img.shields.io/github/actions/workflow/status/guaiguaiguai1/my-project/ci-cd.yml?label=CI%2FCD&logo=github)](https://github.com/guaiguaiguai1/my-project/actions)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![Ant Design](https://img.shields.io/badge/Ant%20Design-5.0-0170FE?logo=antdesign)](https://ant.design)
[![ECharts](https://img.shields.io/badge/ECharts-5.0-AA344D?logo=apacheecharts)](https://echarts.apache.org)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)](https://www.docker.com)

---

## ✨ 项目亮点

| 能力维度 | 展示内容 |
|---------|---------|
| **全栈架构** | React 18 + FastAPI + SQLAlchemy + PostgreSQL 完整前后端分离 |
| **数据可视化** | ECharts 热力图、雷达图、趋势线、排名柱状图等 6+ 种图表 |
| **业务建模** | 9 个基地 × 11 个板块 × 120+ 工步的复杂业务数据建模 |
| **流程管理** | 工步审核全流程（提交→审核→通过/不通过→整改→复审）|
| **智能预警** | 6 种异常预警规则引擎（覆盖率下降/逾期/超期等）|
| **权限体系** | JWT 认证 + RBAC 角色权限（管理员/审核员/基地对接人）|
| **容器化部署** | Docker Compose 一键启动，GitHub Actions CI/CD |

---

## 📊 功能模块

### 1. 首页总览 Dashboard
- 📈 整体覆盖率大屏数字展示（龙山平均/新拓平均/未通过工步/异常预警）
- 📊 9 基地覆盖率排名柱状图（渐变色）
- 🔥 11 板块 × 9 基地覆盖率热力图
- 📉 各基地覆盖率月度趋势折线图
- ⚠️ 实时异常预警消息列表

### 2. 基地管理
- 🏭 9 个基地卡片展示（凌达/凯邦/电工/新元/巴西/芜湖/武安/新材料/再生资源）
- 📋 基地详情页：11 板块雷达图 + 月度趋势 + 审核记录

### 3. 板块分析
- 📊 11 板块多基地覆盖率对比（分组柱状图）
- 📋 板块工步明细与审核状态

### 4. 工步审核
- ✅ 工步提交（系统截图 + 信息填写）
- 🔍 审核操作（通过/不通过 + 审核意见）
- 🔄 整改跟踪（不通过工步 → 整改 → 复审）
- 📝 完整审核日志

### 5. 异常预警
- 🔴 覆盖率下降预警
- 🟡 材料逾期未提交预警
- 🔴 整改超期预警
- 🔵 总部统管内容缺失预警
- ⚙️ 预警规则配置

### 6. 七大任务看板
- 📊 七大建设任务进度总览
- 🏭 各基地任务完成状态
- 📅 时间线甘特图

### 7. 月度报告
- 📄 自动生成月度评审通报
- 📥 Markdown/PDF 导出
- 📚 历史报告存档

---

## 🛠️ 技术栈

### 前端
| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18 | UI 框架 |
| TypeScript | 5.0 | 类型安全 |
| Vite | 5.0 | 构建工具 |
| Ant Design | 5.0 | UI 组件库 |
| ECharts | 5.0 | 数据可视化 |
| Zustand | 4.0 | 状态管理 |
| React Router | 6.0 | 路由管理 |
| Axios | 1.0 | HTTP 客户端 |

### 后端
| 技术 | 版本 | 用途 |
|------|------|------|
| Python | 3.12 | 运行时 |
| FastAPI | 0.115 | Web 框架 |
| SQLAlchemy | 2.0 | ORM |
| Pydantic | 2.0 | 数据验证 |
| JWT | - | 认证授权 |
| SQLite/PostgreSQL | - | 数据库 |

### DevOps
| 技术 | 用途 |
|------|------|
| Docker + Docker Compose | 容器化部署 |
| GitHub Actions | CI/CD 流水线 |
| Nginx | 前端静态资源服务 |

---

## 🚀 快速开始

### 方式一：本地开发

```bash
# 克隆项目
git clone https://github.com/guaiguaiguai1/my-project.git
cd my-project

# 启动后端
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 启动前端（新终端）
cd frontend
npm install
npm run dev
```

访问 http://localhost:5173 查看前端，http://localhost:8000/docs 查看 API 文档。

### 方式二：Docker Compose

```bash
docker-compose up -d
```

访问 http://localhost:3000 查看应用。

### 默认账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 管理员 |
| reviewer | reviewer123 | 审核员 |
| base_ld | ld123 | 凌达基地对接人 |

---

## 📁 项目结构

```
my-project/
├── .github/workflows/      # CI/CD 流水线
├── frontend/                # React 前端
│   ├── src/
│   │   ├── api/            # API 请求封装
│   │   ├── components/     # 通用组件
│   │   ├── pages/          # 页面组件
│   │   │   ├── Dashboard/  # 首页总览
│   │   │   ├── Bases/      # 基地管理
│   │   │   ├── Modules/    # 板块分析
│   │   │   ├── Reviews/    # 工步审核
│   │   │   ├── Alerts/     # 异常预警
│   │   │   ├── Tasks/      # 任务看板
│   │   │   └── Reports/    # 月度报告
│   │   ├── stores/         # Zustand 状态管理
│   │   ├── types/          # TypeScript 类型定义
│   │   └── utils/          # 工具函数
│   ├── Dockerfile
│   └── package.json
├── backend/                 # FastAPI 后端
│   ├── app/
│   │   ├── api/v1/         # API 路由
│   │   ├── models/         # SQLAlchemy 模型
│   │   ├── schemas/        # Pydantic 模型
│   │   ├── services/       # 业务逻辑
│   │   ├── core/           # 核心配置
│   │   └── seed/           # 种子数据
│   ├── Dockerfile
│   └── requirements.txt
├── docker-compose.yml       # Docker 编排
└── README.md
```

---

## 📸 页面预览

### 首页总览
- 5 大 KPI 卡片 + 9 基地排名柱状图 + 热力图 + 趋势线 + 预警列表

### 基地详情
- 11 板块雷达图 + 覆盖率趋势 + 工步审核明细

### 工步审核
- 审核列表 + 统计卡片 + 通过/不通过操作

---

## 📊 数据说明

项目包含基于真实业务场景的种子数据：

- **9 个基地**：凌达格力、凯邦格力、电工格力、新元格力、巴西格力、芜湖精密、武安精密、新材料、再生资源
- **11 个业务板块**：能源管理、环境安全、物流仓储、人力管理、质量管理、设备管理、工艺新品、计划及资源、厂房园区管理、办公行政后勤、制造过程管理
- **120+ 标准工步**：每个板块 10 个标准工步，涵盖完整的数字化覆盖评估
- **5 个月历史数据**：2026年1月-5月的覆盖率数据，展示趋势变化

---

## 🔧 API 文档

启动后端后访问：
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 主要 API 端点

| 模块 | 端点 | 说明 |
|------|------|------|
| 认证 | `POST /api/v1/auth/login` | 用户登录 |
| 看板 | `GET /api/v1/dashboard/overview` | 首页总览 |
| 看板 | `GET /api/v1/dashboard/heatmap` | 热力图数据 |
| 看板 | `GET /api/v1/dashboard/rank` | 基地排名 |
| 基地 | `GET /api/v1/bases` | 基地列表 |
| 板块 | `GET /api/v1/modules` | 板块列表 |
| 审核 | `GET /api/v1/reviews` | 审核列表 |
| 预警 | `GET /api/v1/alerts` | 预警列表 |
| 任务 | `GET /api/v1/tasks/progress` | 任务进度 |
| 报告 | `GET /api/v1/reports` | 报告列表 |

---

## 🎯 设计理念

1. **真实业务场景**：基于工业制品板块数字化覆盖水平管理的真实需求
2. **全栈能力展示**：前端 React + 后端 FastAPI + 数据库 + Docker 部署
3. **工程质量优先**：TypeScript 类型安全、组件化设计、API 抽象层
4. **视觉设计专业**：企业级 Dashboard 设计，一致的配色和交互

---

## 📄 License

MIT License

---

<div align="center">

**⭐ 如果这个项目对你有帮助，请给个 Star！⭐**

</div>

