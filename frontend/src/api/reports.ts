import client from './client';

export interface Report {
  id: number;
  year_month: string;
  summary: string;
  total_reviewed: number;
  total_approved: number;
  total_rejected: number;
  published_at?: string;
}

export interface ReportDetail extends Report {
  content_md?: string;
}

export const getReports = async (): Promise<Report[]> => {
  const response = await client.get('/reports');
  return response.data;
};

export const getReport = async (month: string): Promise<ReportDetail> => {
  const response = await client.get(`/reports/${month}`);
  return response.data;
};

export const exportReport = async (month: string, format: string = 'md'): Promise<string> => {
  const response = await client.get(`/reports/${month}/export`, {
    params: { format },
    responseType: 'text',
  });
  return response.data;
};
