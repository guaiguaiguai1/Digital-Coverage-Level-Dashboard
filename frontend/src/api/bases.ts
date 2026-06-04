import client from './client';

export interface Base {
  id: number;
  name: string;
  code: string;
  base_type: string;
  status: string;
}

export const getBases = async (): Promise<Base[]> => {
  const response = await client.get('/bases');
  return response.data;
};

export const getBase = async (id: number): Promise<Base> => {
  const response = await client.get(`/bases/${id}`);
  return response.data;
};
