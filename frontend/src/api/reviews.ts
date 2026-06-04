import client from './client';
import type { ReviewItem, ReviewStats } from '../types';

export interface ReviewQueryParams {
  review_status?: string;
  base_id?: number;
  module_id?: number;
  month?: string;
}

export const getReviews = async (params?: ReviewQueryParams): Promise<ReviewItem[]> => {
  const response = await client.get('/reviews', { params });
  return response.data;
};

export const createReview = async (data: Partial<ReviewItem>): Promise<ReviewItem> => {
  const response = await client.post('/reviews', data);
  return response.data;
};

export const approveReview = async (id: number): Promise<{ message: string; id: number }> => {
  const response = await client.put(`/reviews/${id}/approve`);
  return response.data;
};

export const rejectReview = async (id: number, data: { review_comment?: string; reject_reason?: string }): Promise<{ message: string; id: number }> => {
  const response = await client.put(`/reviews/${id}/reject`, data);
  return response.data;
};

export const getReviewStats = async (month?: string): Promise<ReviewStats> => {
  const params = month ? { month } : {};
  const response = await client.get('/reviews/stats', { params });
  return response.data;
};

export const getReviewLogs = async (reviewId: number): Promise<any[]> => {
  const response = await client.get(`/reviews/${reviewId}/logs`);
  return response.data;
};
