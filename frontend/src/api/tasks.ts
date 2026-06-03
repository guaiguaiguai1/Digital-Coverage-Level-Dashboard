import client from './client';
import type { TaskItem, TaskProgressItem } from '../types';

export const getTasks = async (): Promise<TaskItem[]> => {
  const response = await client.get('/tasks');
  return response.data;
};

export const getTaskProgress = async (taskId: number): Promise<TaskProgressItem[]> => {
  const response = await client.get(`/tasks/${taskId}/progress`);
  return response.data;
};
