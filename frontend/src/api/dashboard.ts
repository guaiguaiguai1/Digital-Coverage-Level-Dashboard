import client from './client';
import type { OverviewData, HeatmapItem, TrendItem, RankItem, BaseDetail, AlertItem } from '../types';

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

export const getTrend = async (months?: number): Promise<TrendItem[]> => {
  const params = months ? { months } : {};
  const response = await client.get('/dashboard/trend', { params });
  return response.data;
};

export const getBaseDetail = async (baseId: number, month?: string): Promise<BaseDetail> => {
  const params = month ? { month } : {};
  const response = await client.get(`/dashboard/bases/${baseId}`, { params });
  return response.data;
};

export const getAlerts = async (params?: {
  alert_type?: string;
  severity?: string;
  is_resolved?: boolean;
}): Promise<AlertItem[]> => {
  const response = await client.get('/alerts', { params });
  return response.data;
};
