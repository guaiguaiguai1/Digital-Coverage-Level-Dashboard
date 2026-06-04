import client from './client';
import type { AlertItem, AlertRule } from '../types';

export interface AlertQueryParams {
  alert_type?: string;
  severity?: string;
  is_resolved?: boolean;
}

export const getAlerts = async (params?: AlertQueryParams): Promise<AlertItem[]> => {
  const response = await client.get('/alerts', { params });
  return response.data;
};

export const resolveAlert = async (id: number): Promise<{ message: string; id: number }> => {
  const response = await client.put(`/alerts/${id}/resolve`);
  return response.data;
};

export const getAlertRules = async (): Promise<AlertRule[]> => {
  const response = await client.get('/alerts/rules');
  return response.data;
};
