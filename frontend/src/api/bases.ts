import client from './client';
import type { Base, BaseDetail } from '../types';

export const getBases = async (): Promise<Base[]> => {
  const response = await client.get('/bases');
  return response.data;
};

export const getBase = async (id: number): Promise<BaseDetail> => {
  const response = await client.get(`/bases/${id}`);
  return response.data;
};
