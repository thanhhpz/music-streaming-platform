'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { register } from '@/lib/auth';
import { useAuthStore } from '@/stores/auth';

export default function RegisterPage() {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === 'authenticated') router.replace('/');
  }, [status, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(email, username, password);
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-57px)] items-center justify-center bg-neutral-950 p-4 text-white">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-4 rounded-xl bg-neutral-900 p-6"
      >
        <h1 className="text-2xl font-bold">Tạo tài khoản</h1>

        {error && (
          <p className="rounded bg-red-500/10 p-2 text-sm text-red-400">
            {error}
          </p>
        )}

        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 outline-none focus:border-green-500"
        />
        <input
          type="text"
          required
          minLength={3}
          maxLength={20}
          placeholder="Tên người dùng (3-20 ký tự)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 outline-none focus:border-green-500"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="Mật khẩu (tối thiểu 8 ký tự)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 outline-none focus:border-green-500"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-green-500 py-2 font-semibold text-black hover:bg-green-400 disabled:opacity-50"
        >
          {loading ? 'Đang tạo tài khoản...' : 'Đăng ký'}
        </button>

        <p className="text-center text-sm text-neutral-400">
          Đã có tài khoản?{' '}
          <Link href="/login" className="text-green-400 hover:underline">
            Đăng nhập
          </Link>
        </p>
      </form>
    </main>
  );
}