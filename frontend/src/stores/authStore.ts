import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import client from '../api/client';
import type { LoginRequest, LoginResponse, UserInfo } from '../types';

interface AuthState {
  token: string | null;
  user: UserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  checkAuth: () => boolean;
  fetchUserInfo: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (credentials: LoginRequest) => {
        set({ isLoading: true });
        try {
          const response = await client.post<LoginResponse>('/auth/login', credentials);
          const { access_token } = response.data;
          localStorage.setItem('token', access_token);
          set({
            token: access_token,
            isAuthenticated: true,
            isLoading: false,
          });
          // Fetch user info after login
          await get().fetchUserInfo();
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      fetchUserInfo: async () => {
        try {
          const response = await client.get<UserInfo>('/auth/me');
          const user = response.data;
          localStorage.setItem('user', JSON.stringify(user));
          set({ user });
        } catch (error) {
          console.error('Failed to fetch user info:', error);
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        });
      },

      checkAuth: () => {
        const { token } = get();
        if (!token) {
          return false;
        }
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          const exp = payload.exp * 1000;
          if (Date.now() >= exp) {
            get().logout();
            return false;
          }
          return true;
        } catch {
          get().logout();
          return false;
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
