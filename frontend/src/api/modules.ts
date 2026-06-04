import client from './client';

export interface Module {
  id: number;
  name: string;
  code: string;
  sort_order: number;
  description: string;
}

export interface ModuleComparison {
  base_name: string;
  base_code: string;
  total_steps: number;
  covered_steps: number;
  coverage_rate: number;
}

export interface ModuleStep {
  id: number;
  step_name: string;
  sub_module: string;
  system_name: string;
  review_status: string;
  review_comment?: string;
  reject_reason?: string;
}

export const getModules = async (): Promise<Module[]> => {
  const response = await client.get('/modules');
  return response.data;
};

export const getModuleComparison = async (moduleId: number, month?: string): Promise<ModuleComparison[]> => {
  const params = month ? { month } : {};
  const response = await client.get(`/modules/${moduleId}/comparison`, { params });
  return response.data;
};

export const getModuleSteps = async (moduleId: number, baseId: number, month?: string): Promise<ModuleStep[]> => {
  const params: any = { base_id: baseId };
  if (month) params.month = month;
  const response = await client.get(`/modules/${moduleId}/steps`, { params });
  return response.data;
};
