'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';
import { logout } from '@/lib/auth';
import { Search } from 'lucide-react';

export function Navbar() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const status = useAuthStore((s) => s.status);

  async function handleLogout() {
    await logout();
    router.push('/');
  }

  return (
    <header className="flex items-center justify-between border-b border-neutral-800 bg-neutral-950 px-6 py-3 text-white">
      <Link href="/" className="text-lg font-bold">
        Music App
      </Link>

      <nav className="flex items-center gap-4 text-sm">
        {status === 'authenticated' && user ? (
          <>
            {/* chi admin moi thay link quan tri */}
            {user.role == 'ADMIN' && (
              <Link href="/admin" className="hover:text-green-400">
                Quản trị
              </Link>
            )}
            <Link href="/search" className="flex items-center gap-1 hover:text-green-400">
              <Search size={16} /> Tìm kiếm
            </Link>
            <Link href="/library" className="hover:text-green-400">
              Thư viện
            </Link>
            <span className="text-neutral-400">{user.username}</span>
            <button
              onClick={handleLogout}
              className="rounded-full border border-neutral-600 px-4 py-1 hover:bg-neutral-800"
            >
              Đăng xuất
            </button>
          </>
        ) : status === 'guest' ? (
          <>
            <Link href="/login" className="hover:text-green-400">
              Đăng nhập
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-green-500 px-4 py-1 font-medium text-black hover:bg-green-400"
            >
              Đăng ký
            </Link>
          </>
        ) : null /* loading: chưa hiện gì để tránh nhấp nháy */}
      </nav>
    </header>
  );
}