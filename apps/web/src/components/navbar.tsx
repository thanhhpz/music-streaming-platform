'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Library, LogOut, Search, Shield } from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { logout } from '@/lib/auth';

const linkCls = 'flex items-center gap-1.5 rounded px-2 py-1.5 text-sm text-neutral-200 hover:text-green-400';

export function Navbar() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const status = useAuthStore((s) => s.status);

  async function handleLogout() {
    await logout();
    router.push('/');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-800 bg-neutral-950/90 text-white backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="text-lg font-bold">
          🎵<span className="hidden sm:inline"> Music App</span>
        </Link>

        <nav aria-label="Điều hướng chính" className="flex items-center gap-1 sm:gap-3">
          {/* Nhãn chữ chỉ hiện từ 640px; trên điện thoại chỉ còn biểu tượng (có aria-label) */}
          <Link href="/search" aria-label="Tìm kiếm" className={linkCls}>
            <Search size={18} />
            <span className="hidden sm:inline">Tìm kiếm</span>
          </Link>

          {status === 'authenticated' && user ? (
            <>
              <Link href="/library" aria-label="Thư viện" className={linkCls}>
                <Library size={18} />
                <span className="hidden sm:inline">Thư viện</span>
              </Link>
              {user.role === 'ADMIN' && (
                <Link href="/admin" aria-label="Quản trị" className={linkCls}>
                  <Shield size={18} />
                  <span className="hidden sm:inline">Quản trị</span>
                </Link>
              )}
              <span className="hidden max-w-32 truncate text-sm text-neutral-400 md:inline">{user.username}</span>
              <button onClick={handleLogout} aria-label="Đăng xuất" className={linkCls}>
                <LogOut size={18} />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </>
          ) : status === 'guest' ? (
            <>
              <Link href="/login" className={linkCls}>
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-green-500 px-3 py-1 text-sm font-medium text-black hover:bg-green-400"
              >
                Đăng ký
              </Link>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}