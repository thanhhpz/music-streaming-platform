import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CoverImage } from '@/components/cover-image';
import { SongList } from '@/components/song-list';
import { PageShell } from '@/components/ui/page-shell';
import { Skeleton, SongListSkeleton } from '@/components/ui/skeleton';
import { apiGetOrNull } from '@/lib/server-api';
import type { AlbumDetail, Song } from '@/types/music';

type Params = Promise<{ id: string }>;

export default function AlbumPage({ params }: { params: Params }) {
  return (
    <PageShell>
      <Suspense
        fallback={
          <>
            <Skeleton className="mb-8 h-40 w-full" />
            <SongListSkeleton rows={4} />
          </>
        }
      >
        <AlbumContent params={params} />
      </Suspense>
    </PageShell>
  );
}

async function AlbumContent({ params }: { params: Params }) {
  const { id } = await params;
  const album = await apiGetOrNull<AlbumDetail>(`/albums/${id}`);
  if (!album) notFound();

  const songs: Song[] = album.songs.map((s) => ({
    ...s,
    artist: album.artist,
    album: { id: album.id, title: album.title, coverUrl: album.coverUrl },
    genres: [],
  }));

  return (
    <>
      {/* Điện thoại: xếp dọc, căn giữa; từ 640px: xếp ngang */}
      <div className="mb-8 flex flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:gap-6 sm:text-left">
        <CoverImage src={album.coverUrl} sizes="160px" className="h-40 w-40 shrink-0 rounded" />
        <div className="min-w-0">
          <p className="text-sm uppercase text-neutral-400">Album</p>
          <h1 className="text-2xl font-bold sm:text-3xl">{album.title}</h1>
          <p className="mt-2 text-neutral-400">
            <Link href={`/artists/${album.artist.id}`} className="hover:underline">
              {album.artist.name}
            </Link>
            {album.releaseDate && ` · ${new Date(album.releaseDate).getFullYear()}`}
            {` · ${songs.length} bài`}
          </p>
        </div>
      </div>

      <SongList songs={songs} />
    </>
  );
}