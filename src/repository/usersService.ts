import api from '../lib/api';

export interface User {
  id: string;
  name: string;
  avatar: string;
  createdAt?: Date;
}

export interface FetchUsersParams {
  completed?: boolean;
  limit?: number;
  page?: number;
}

export interface FetchUsersResponse {
  data: User[];
  total?: number;
  page?: number;
  limit?: number;
}

export const usersService = {
  async fetchAll(params: FetchUsersParams = {}): Promise<FetchUsersResponse> {
    const { completed, limit = 50, page = 1 } = params;

    const queryParams = new URLSearchParams();

    if (completed !== undefined) {
      queryParams.append('completed', completed.toString());
    }

    queryParams.append('limit', limit.toString());
    queryParams.append('page', page.toString());

    try {
      const response = await api.get(`?${queryParams.toString()}`);

      return {
        data: response.data,
        total: response.headers['x-total-count'] ? parseInt(response.headers['x-total-count']) : undefined,
        page,
        limit,
      };
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },
};

export default usersService;