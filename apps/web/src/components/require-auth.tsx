'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);

  useEffect(() => {
    if (status === 'guest') router.replace('/login');
  }, [status, router]);

  // loading hoặc đang chờ chuyển hướng: không hiện nội dung được bảo vệ
  if (status !== 'authenticated') {
    return <p className="p-8 text-neutral-500">Đang tải...</p>;
  }

  return <>{children}</>;
}