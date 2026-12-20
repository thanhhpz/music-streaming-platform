import { create } from 'zustand';

export interface User {
  id: string;
  email: string;
  username: string;
  role: 'USER' | 'ADMIN';
  avatarUrl: string | null;
  createdAt: string;
}

type Status = 'loading' | 'authenticated' | 'guest';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  status: Status;
  setSession: (user: User, accessToken: string) => void;
  setAccessToken: (accessToken: string) => void;
  setGuest: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  status: 'loading', // lúc mở trang chưa biết ai là ai
  setSession: (user, accessToken) =>
    set({ user, accessToken, status: 'authenticated' }),
  setAccessToken: (accessToken) => set({ accessToken }),
  setGuest: () => set({ user: null, accessToken: null, status: 'guest' }),
}));