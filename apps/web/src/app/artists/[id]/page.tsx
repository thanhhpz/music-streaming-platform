import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { AlbumCard } from '@/components/cards';
import { CoverImage } from '@/components/cover-image';
import { SongList } from '@/components/song-list';
import { PageShell } from '@/components/ui/page-shell';
import { Skeleton, SongListSkeleton } from '@/components/ui/skeleton';
import { apiGetOrNull } from '@/lib/server-api';
import type { ArtistDetail, Song } from '@/types/music';

type Params = Promise<{ id: string }>;

export default function ArtistPage({ params }: { params: Params }) {
  return (
    <PageShell>
      <Suspense
        fallback={
          <>
            <Skeleton className="mb-8 h-36 w-full" />
            <SongListSkeleton rows={4} />
          </>
        }
      >
        <ArtistContent params={params} />
      </Suspense>
    </PageShell>
  );
}

async function ArtistContent({ params }: { params: Params }) {
  const { id } = await params;
  const artist = await apiGetOrNull<ArtistDetail>(`/artists/${id}`);
  if (!artist) notFound();

  const songs: Song[] = artist.songs.map((s) => ({
    ...s,
    artist: { id: artist.id, name: artist.name },
    genres: [],
  }));

  return (
    <>
      <div className="mb-8 flex flex-col items-center gap-4 text-center sm:flex-row sm:gap-6 sm:text-left">
        <CoverImage src={artist.imageUrl} fallback="user" sizes="144px" className="h-36 w-36 shrink-0 rounded-full" />
        <div className="min-w-0">
          <p className="text-sm uppercase text-neutral-400">Nghệ sĩ</p>
          <h1 className="text-2xl font-bold sm:text-3xl">{artist.name}</h1>
          {artist.bio && <p className="mt-2 max-w-xl text-neutral-400">{artist.bio}</p>}
        </div>
      </div>

      <h2 className="mb-3 text-xl font-bold">Bài hát nổi bật</h2>
      <SongList songs={songs} />

      {artist.albums.length > 0 && (
        <>
          <h2 className="mb-3 mt-10 text-xl font-bold">Album</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {artist.albums.map((a) => (
              <li key={a.id}>
                <AlbumCard album={a} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}