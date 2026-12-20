const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export async function apiGet<T>(path: string): Promise<T> {
  // no-store: luôn lấy dữ liệu mới, không cache
  const res = await fetch(`${API_URL}${path}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`API lỗi ${res.status}`);
  return res.json();
}