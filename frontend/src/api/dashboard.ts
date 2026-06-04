import client from './client';
import type { OverviewData, HeatmapItem, TrendItem, RankItem, BaseDetail } from '../types';

export const getOverview = async (month?: string): Promise<OverviewData> => {
  const params = month ? { month } : {};
  const response = await client.get('/dashboard/overview', { params });
  return response.data;
};

export const getHeatmap = async (month?: string): Promise<HeatmapItem[]> => {
  const params = month ? { month } : {};
  const response = await client.get('/dashboard/heatmap', { params });
  return response.data;
};

export const getRank = async (month?: string): Promise<RankItem[]> => {
  const params = month ? { month } : {};
  const response = await client.get('/dashboard/rank', { params });
  return response.data;
};

export const getTrend = async (months?: number, baseId?: number): Promise<TrendItem[]> => {
  const params: any = {};
  if (months) params.months = months;
  if (baseId) params.base_id = baseId;
  const response = await client.get('/dashboard/trend', { params });
  return response.data;
};

export const getBaseDetail = async (baseId: number, month?: string): Promise<BaseDetail> => {
  const params = month ? { month } : {};
  const response = await client.get(`/dashboard/bases/${baseId}`, { params });
  return response.data;
};
