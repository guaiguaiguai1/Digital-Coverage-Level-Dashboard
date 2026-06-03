import client from './client';
import type { AlertItem } from '../types';

export interface AlertQueryParams {
  severity?: string;
  type?: string;
  is_resolved?: boolean;
  base_id?: number;
  page?: number;
  page_size?: number;
}

export const getAlerts = async (params?: AlertQueryParams): Promise<{ items: AlertItem[]; total: number }> => {
  const response = await client.get('/alerts', { params });
  return response.data;
};

export const resolveAlert = async (id: number, resolution?: string): Promise<AlertItem> => {
  const response = await client.post(`/alerts/${id}/resolve`, { resolution });
  return response.data;
};

export const getAlertRules = async (): Promise<any[]> => {
  const response = await client.get('/alerts/rules');
  return response.data;
};
