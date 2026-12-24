import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGetOrNull } from '@/lib/server-api';
import { SongList } from '@/components/song-list';
import type { AlbumDetail, Song } from '@/types/music';

type Params = Promise<{ id: string }>;

// Component trang: không async, không await (vỏ tĩnh). `params` là Promise như `searchParams`.
export default function AlbumPage({ params }: { params: Params }) {
  return (
    <main className="min-h-screen bg-neutral-950 p-8 text-white">
      <div className="mx-auto max-w-3xl">
        <Suspense fallback={<p className="text-neutral-500">Đang tải album...</p>}>
          <AlbumContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function AlbumContent({ params }: { params: Params }) {
  const { id } = await params;
  const album = await apiGetOrNull<AlbumDetail>(`/albums/${id}`);
  if (!album) notFound();

  // Ghép phần còn thiếu để khớp kiểu Song mà Player cần
  const songs: Song[] = album.songs.map((s) => ({
    ...s,
    artist: album.artist,
    album: { id: album.id, title: album.title, coverUrl: album.coverUrl },
    genres: [],
  }));

  return (
    <>
      <div className="mb-8 flex items-end gap-6">
        {album.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={album.coverUrl} alt="" className="h-40 w-40 rounded object-cover" />
        ) : (
          <div className="h-40 w-40 rounded bg-neutral-800" />
        )}
        <div>
          <p className="text-sm uppercase text-neutral-400">Album</p>
          <h1 className="text-3xl font-bold">{album.title}</h1>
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