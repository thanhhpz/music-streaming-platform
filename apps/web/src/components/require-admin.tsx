'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (status === 'guest') router.replace('/login');
  }, [status, router]);

  if (status !== 'authenticated') {
    return <p className="p-8 text-neutral-500">Đang tải...</p>;
  }

  if (user?.role !== 'ADMIN') {
    return (
      <div className="p-8 text-white">
        <h1 className="text-2xl font-bold">403 - Khong co quyen</h1>
        <p className="mt-2 text-neutral-400">trang nay only quan tri nguoi thuong khong vao duoc</p>
        <Link href="/" className="mt-4 inline-block text-green-400 hover:underline">
          ve trang chu di
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}