import client from './client';
import type { ReviewItem, ReviewStats } from '../types';

export interface ReviewQueryParams {
  status?: string;
  base_id?: number;
  module_id?: number;
  page?: number;
  page_size?: number;
}

export const getReviews = async (params?: ReviewQueryParams): Promise<{ items: ReviewItem[]; total: number }> => {
  const response = await client.get('/reviews', { params });
  return response.data;
};

export const createReview = async (data: Partial<ReviewItem>): Promise<ReviewItem> => {
  const response = await client.post('/reviews', data);
  return response.data;
};

export const approveReview = async (id: number, comments?: string): Promise<ReviewItem> => {
  const response = await client.post(`/reviews/${id}/approve`, { comments });
  return response.data;
};

export const rejectReview = async (id: number, comments: string): Promise<ReviewItem> => {
  const response = await client.post(`/reviews/${id}/reject`, { comments });
  return response.data;
};

export const getReviewStats = async (month?: string): Promise<ReviewStats> => {
  const params = month ? { month } : {};
  const response = await client.get('/reviews/stats', { params });
  return response.data;
};
