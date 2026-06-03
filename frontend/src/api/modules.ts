import client from './client';
import type { Module, HeatmapItem } from '../types';

export const getModules = async (): Promise<Module[]> => {
  const response = await client.get('/modules');
  return response.data;
};

export const getModuleComparison = async (moduleId: number, month?: string): Promise<HeatmapItem[]> => {
  const params = month ? { month } : {};
  const response = await client.get(`/modules/${moduleId}/comparison`, { params });
  return response.data;
};

export const getModuleSteps = async (moduleId: number): Promise<any[]> => {
  const response = await client.get(`/modules/${moduleId}/steps`);
  return response.data;
};
