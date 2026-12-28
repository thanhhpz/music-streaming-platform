import { Suspense } from 'react';
import Link from 'next/link';
import { SongList } from '@/components/song-list';
import { PageShell } from '@/components/ui/page-shell';
import { SongListSkeleton } from '@/components/ui/skeleton';
import { apiGet } from '@/lib/server-api';
import type { Genre, Paginated, Song } from '@/types/music';

type SearchParams = Promise<{ genre?: string }>;

// Vỏ tĩnh: không async, không await
export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageShell>
      <h1 className="mb-4 text-2xl font-bold sm:text-3xl">Bài hát</h1>
      {/* fallback là skeleton đúng hình dạng danh sách nên trang không giật khi dữ liệu về */}
      <Suspense fallback={<SongListSkeleton />}>
        <SongsSection searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

async function SongsSection({ searchParams }: { searchParams: SearchParams }) {
  const { genre } = await searchParams;

  const query = new URLSearchParams({ limit: '20' });
  if (genre) query.set('genre', genre);

  const [songs, genres] = await Promise.all([
    apiGet<Paginated<Song>>(`/songs?${query}`),
    apiGet<Genre[]>('/genres'),
  ]);

  const chip = (active: boolean) =>
    `rounded-full px-4 py-1 text-sm ${active ? 'bg-green-500 text-black' : 'bg-neutral-800 hover:bg-neutral-700'}`;

  return (
    <>
      <nav aria-label="Lọc theo thể loại" className="mb-6 flex flex-wrap gap-2">
        <Link href="/" className={chip(!genre)}>
          Tất cả
        </Link>
        {genres.map((g) => (
          <Link key={g.id} href={`/?genre=${g.slug}`} className={chip(genre === g.slug)}>
            {g.name}
          </Link>
        ))}
      </nav>

      <p className="mb-4 text-sm text-neutral-400">{songs.meta.total} bài hát</p>
      <SongList songs={songs.data} />
    </>
  );
}