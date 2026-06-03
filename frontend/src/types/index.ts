export interface Base {
  id: number;
  name: string;
  type: 'longshan' | 'xintuo';
  coverage_rate: number;
  module_count: number;
  passed_steps: number;
  total_steps: number;
  status: 'normal' | 'warning' | 'critical';
  created_at: string;
  updated_at: string;
}

export interface Module {
  id: number;
  name: string;
  code: string;
  description: string;
  step_count: number;
  created_at: string;
}

export interface OverviewData {
  overall_coverage: number;
  longshan_avg: number;
  xintuo_avg: number;
  failed_steps: number;
  alert_count: number;
  base_count: number;
  module_count: number;
  total_steps: number;
  passed_steps: number;
  month: string;
}

export interface HeatmapItem {
  base_name: string;
  module_name: string;
  coverage_rate: number;
  base_id: number;
  module_id: number;
}

export interface TrendItem {
  month: string;
  base_name: string;
  coverage_rate: number;
  base_id: number;
}

export interface RankItem {
  base_id: number;
  base_name: string;
  base_type: 'longshan' | 'xintuo';
  coverage_rate: number;
  passed_steps: number;
  total_steps: number;
  rank: number;
}

export interface BaseDetail {
  base: Base;
  modules: BaseModuleCoverage[];
  monthly_trend: TrendItem[];
  recent_alerts: AlertItem[];
}

export interface BaseModuleCoverage {
  module_id: number;
  module_name: string;
  module_code: string;
  coverage_rate: number;
  passed_steps: number;
  total_steps: number;
  status: 'passed' | 'failed' | 'partial';
}

export interface ReviewItem {
  id: number;
  base_id: number;
  base_name: string;
  module_id: number;
  module_name: string;
  step_name: string;
  step_code: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewer: string;
  review_date: string;
  comments: string;
  evidence_url: string;
  created_at: string;
  updated_at: string;
}

export interface AlertItem {
  id: number;
  base_id: number;
  base_name: string;
  module_id: number;
  module_name: string;
  severity: 'critical' | 'warning' | 'info';
  type: 'coverage_drop' | 'step_failed' | 'data_missing' | 'threshold_breach';
  title: string;
  message: string;
  is_resolved: boolean;
  resolved_by: string;
  resolved_at: string;
  created_at: string;
}

export interface TaskItem {
  id: number;
  name: string;
  description: string;
  module_id: number;
  module_name: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  priority: 'high' | 'medium' | 'low';
  due_date: string;
  assigned_to: string;
  progress: TaskProgressItem[];
  created_at: string;
}

export interface TaskProgressItem {
  base_id: number;
  base_name: string;
  completed: boolean;
  completed_at: string;
  notes: string;
}

export interface ReportItem {
  id: number;
  month: string;
  title: string;
  overall_coverage: number;
  base_count: number;
  module_count: number;
  alert_count: number;
  review_count: number;
  file_url: string;
  file_size: number;
  generated_at: string;
  generated_by: string;
}

export interface ReviewStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  approval_rate: number;
  avg_review_time: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: {
    id: number;
    username: string;
    name: string;
    role: string;
  };
}
