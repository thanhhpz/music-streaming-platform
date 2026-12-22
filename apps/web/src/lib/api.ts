import { useAuthStore } from '@/stores/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// Gộp nhiều lần refresh cùng lúc thành MỘT request duy nhất.
// Bắt buộc phải có vì backend xoay vòng refresh token: gọi hai lần với
// cùng một token thì lần hai bị coi là token bị đánh cắp.
let refreshing: Promise<string | null> | null = null;

export function refreshAccessToken(): Promise<string | null> {
  if (!refreshing) {
    refreshing = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include', // để trình duyệt gửi cookie refresh_token
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = await res.json();
        return data.accessToken as string;
      })
      .catch(() => null)
      .finally(() => {
        refreshing = null; // xong thì cho phép lần refresh sau
      });
  }
  return refreshing;
}

// Các endpoint này không thử refresh lại khi gặp 401
const NO_RETRY = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

export async function api<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const token = useAuthStore.getState().accessToken;
  const headers = new Headers(options.headers);
  const isForm = options.body instanceof FormData;
  //Form data de trinh duyet tu dat content Type kem boundary Tuyet doi khong the tu dat
  if (options.body && !isForm && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  // Hết hạn token: refresh một lần rồi gọi lại đúng request đó
  if (res.status === 401 && retry && !NO_RETRY.includes(path)) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      useAuthStore.getState().setAccessToken(newToken);
      return api<T>(path, options, false); // retry=false để không lặp vô hạn
    }
    useAuthStore.getState().setGuest();
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const message = Array.isArray(body?.message)
      ? body.message.join(', ') // NestJS trả mảng khi nhiều lỗi validation
      : (body?.message ?? 'Có lỗi xảy ra, thử lại sau');
    throw new ApiError(res.status, message);
  }

  return res.json();
}