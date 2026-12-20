import { api, refreshAccessToken } from './api';
import { useAuthStore, type User } from '@/stores/auth';

interface AuthResponse {
  user: User;
  accessToken: string;
}

export async function login(email: string, password: string) {
  const data = await api<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  useAuthStore.getState().setSession(data.user, data.accessToken);
}

export async function register(
  email: string,
  username: string,
  password: string,
) {
  const data = await api<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, username, password }),
  });
  useAuthStore.getState().setSession(data.user, data.accessToken);
}

export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' });
  } finally {
    // Dù server lỗi, phía client vẫn xóa phiên
    useAuthStore.getState().setGuest();
  }
}

// Gọi khi mở app: thử khôi phục phiên từ cookie refresh token
export async function initAuth() {
  const { setAccessToken, setSession, setGuest } = useAuthStore.getState();

  const token = await refreshAccessToken();
  if (!token) {
    setGuest();
    return;
  }

  setAccessToken(token);
  try {
    const user = await api<User>('/auth/me');
    setSession(user, token);
  } catch {
    setGuest();
  }
}