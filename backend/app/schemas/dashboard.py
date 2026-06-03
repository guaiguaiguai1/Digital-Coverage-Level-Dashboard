from pydantic import BaseModel
from typing import Optional


class OverviewResponse(BaseModel):
    overall_rate: float
    longshan_avg: float
    xingtuo_avg: float
    rejected_steps: int
    alert_count: int
    total_bases: int
    total_modules: int
    reviewed_bases: int


class HeatmapItem(BaseModel):
    base_name: str
    base_code: str
    module_name: str
    module_code: str
    coverage_rate: float
    total_steps: int
    covered_steps: int


class TrendItem(BaseModel):
    base_name: str
    base_code: str
    months: list[str]
    rates: list[float]


class RankItem(BaseModel):
    base_name: str
    base_code: str
    base_type: str
    coverage_rate: float
    total_steps: int
    covered_steps: int


class BaseModuleCoverage(BaseModel):
    module_name: str
    module_code: str
    total_steps: int
    covered_steps: int
    coverage_rate: float


class BaseDetailResponse(BaseModel):
    base_name: str
    base_code: str
    base_type: str
    overall_rate: float
    total_steps: int
    covered_steps: int
    modules: list[BaseModuleCoverage]
    month_change: Optional[float] = None
