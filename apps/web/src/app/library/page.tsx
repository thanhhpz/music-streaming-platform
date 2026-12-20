'use client';

import { RequireAuth } from '@/components/require-auth';
import { useAuthStore } from '@/stores/auth';

export default function LibraryPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <RequireAuth>
      <main className="mx-auto max-w-4xl p-8">
        <h1 className="text-2xl font-bold">Thư viện của {user?.username}</h1>
        <p className="mt-2 text-neutral-500">
          Playlist và bài hát đã thích sẽ nằm ở đây.
        </p>
      </main>
    </RequireAuth>
  );
}