const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export async function apiGet<T>(path: string): Promise<T> {
  // no-store: luôn lấy dữ liệu mới, không cache
  const res = await fetch(`${API_URL}${path}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`API lỗi ${res.status}`);
  return res.json();
}

// tra null neu 404 (de trang goi notFound()), loi khac thi nems loi
export async function apiGetOrNull<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_URL}${path}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API lỗi ${res.status}`);
  return res.json();
}