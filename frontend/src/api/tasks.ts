import client from './client';

export interface Task {
  id: number;
  task_code: string;
  task_name: string;
  description: string;
}

export interface TaskProgress {
  task_code: string;
  task_name: string;
  base_name: string;
  base_code: string;
  status: string;
  progress_pct: number;
  start_date?: string;
  target_date?: string;
  completed_date?: string;
  notes?: string;
}

export const getTasks = async (): Promise<Task[]> => {
  const response = await client.get('/tasks');
  return response.data;
};

export const getTaskProgress = async (baseId?: number): Promise<TaskProgress[]> => {
  const params = baseId ? { base_id: baseId } : {};
  const response = await client.get('/tasks/progress', { params });
  return response.data;
};
