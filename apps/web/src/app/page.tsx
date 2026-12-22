import { Suspense } from 'react';
import Link from 'next/link';
import { apiGet } from '@/lib/server-api';
import { formatDuration } from '@/lib/format';
import type { Genre, Paginated, Song } from '@/types/music';

type SearchParams = Promise<{ genre?: string }>;

// Component trang: KHÔNG async, KHÔNG await . Phần này  hiện ngay lập tức.
export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="min-h-screen bg-neutral-950 p-8 text-white">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-4 text-3xl font-bold">Bài hát</h1>
        <Suspense fallback={<p className="text-neutral-500">Đang tải bài hát...</p>}>
          <SongsSection searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

// Phần động: đọc searchParams và gọi API.
async function SongsSection({ searchParams }: { searchParams: SearchParams }) {
  const { genre } = await searchParams;

  const query = new URLSearchParams({ limit: '20' });
  if (genre) query.set('genre', genre);

  const [songs, genres] = await Promise.all([
    apiGet<Paginated<Song>>(`/songs?${query}`),
    apiGet<Genre[]>('/genres'),
  ]);

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/"
          className={`rounded-full px-4 py-1 text-sm ${!genre ? 'bg-green-500 text-black' : 'bg-neutral-800'}`}
        >
          Tất cả
        </Link>
        {genres.map((g) => (
          <Link
            key={g.id}
            href={`/?genre=${g.slug}`}
            className={`rounded-full px-4 py-1 text-sm ${genre === g.slug ? 'bg-green-500 text-black' : 'bg-neutral-800'}`}
          >
            {g.name}
          </Link>
        ))}
      </div>

      <p className="mb-4 text-sm text-neutral-400">{songs.meta.total} bài hát</p>

      <ul className="space-y-3">
        {songs.data.map((song) => (
          <li key={song.id} className="rounded-lg bg-neutral-900 p-4">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="font-semibold">{song.title}</p>
                <p className="text-sm text-neutral-400">
                  {song.artist.name}
                  {song.album && ` · ${song.album.title}`}
                </p>
              </div>
              <span className="text-sm text-neutral-500">
                {formatDuration(song.duration)}
              </span>
            </div>
            {/* Tạm dùng thẻ audio mặc định; */}
            <audio controls preload="none" src={song.audioUrl} className="mt-3 w-full" />
          </li>
        ))}
      </ul>
    </>
  );
}