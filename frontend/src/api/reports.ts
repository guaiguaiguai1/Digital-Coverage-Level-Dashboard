import client from './client';
import type { ReportItem } from '../types';

export const getReports = async (): Promise<ReportItem[]> => {
  const response = await client.get('/reports');
  return response.data;
};

export const getReport = async (id: number): Promise<ReportItem> => {
  const response = await client.get(`/reports/${id}`);
  return response.data;
};

export const exportReport = async (id: number): Promise<Blob> => {
  const response = await client.get(`/reports/${id}/export`, {
    responseType: 'blob',
  });
  return response.data;
};
