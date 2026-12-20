'use client';

import { useEffect } from 'react';
import { initAuth } from '@/lib/auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initAuth(); // chạy một lần khi app mở
  }, []);

  return <>{children}</>;
}