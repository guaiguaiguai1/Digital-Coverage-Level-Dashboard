// Base types matching backend schemas
export interface Base {
  id: number;
  name: string;
  code: string;
  base_type: 'longshan' | 'xingtuo';
}

export interface Module {
  id: number;
  name: string;
  code: string;
  description: string;
  step_count: number;
}

// Dashboard types - matching backend/app/schemas/dashboard.py
export interface OverviewData {
  overall_rate: number;
  longshan_avg: number;
  xingtuo_avg: number;
  rejected_steps: number;
  alert_count: number;
  total_bases: number;
  total_modules: number;
  reviewed_bases: number;
}

export interface HeatmapItem {
  base_name: string;
  base_code: string;
  module_name: string;
  module_code: string;
  coverage_rate: number;
  total_steps: number;
  covered_steps: number;
}

export interface TrendItem {
  base_name: string;
  base_code: string;
  months: string[];
  rates: number[];
}

export interface RankItem {
  base_name: string;
  base_code: string;
  base_type: string;
  coverage_rate: number;
  total_steps: number;
  covered_steps: number;
}

export interface BaseDetail {
  base_name: string;
  base_code: string;
  base_type: string;
  overall_rate: number;
  total_steps: number;
  covered_steps: number;
  modules: BaseModuleCoverage[];
  month_change?: number;
}

export interface BaseModuleCoverage {
  module_name: string;
  module_code: string;
  total_steps: number;
  covered_steps: number;
  coverage_rate: number;
}

// Review types - matching backend/app/schemas/review.py
export interface ReviewItem {
  id: number;
  base_name: string;
  base_code: string;
  module_name: string;
  module_code: string;
  sub_module: string;
  system_name: string;
  system_type: string;
  function_desc: string;
  content_desc: string;
  review_status: 'pending' | 'approved' | 'rejected' | 'rectifying' | 're_review';
  reviewer?: string;
  review_date?: string;
  comments?: string;
  evidence_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  rectifying: number;
  re_review: number;
  approval_rate: number;
}

// Alert types - matching backend/app/schemas/alert.py
export interface AlertItem {
  id: number;
  base_name: string;
  base_code: string;
  module_name?: string;
  module_code?: string;
  severity: 'critical' | 'warning' | 'info';
  alert_type: string;
  title: string;
  message: string;
  is_resolved: boolean;
  resolved_by?: string;
  resolved_at?: string;
  created_at: string;
}

export interface AlertRule {
  id: string;
  name: string;
  description: string;
  severity: 'critical' | 'warning' | 'info';
  enabled: boolean;
}

// Task types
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
  created_at: string;
}

export interface TaskProgressItem {
  base_id: number;
  base_name: string;
  completed: boolean;
  completed_at?: string;
  notes?: string;
}

// Report types
export interface ReportItem {
  id: number;
  month: string;
  title: string;
  overall_coverage: number;
  base_count: number;
  module_count: number;
  alert_count: number;
  review_count: number;
  file_url?: string;
  file_size?: number;
  generated_at: string;
  generated_by: string;
}

// Auth types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface UserInfo {
  id: number;
  username: string;
  name: string;
  role: 'admin' | 'reviewer' | 'base_liaison';
}

// Pagination
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}
