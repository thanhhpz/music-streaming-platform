import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGetOrNull } from '@/lib/server-api';
import { SongList } from '@/components/song-list';
import type { ArtistDetail, Song } from '@/types/music';

type Params = Promise<{ id: string }>;

export default function ArtistPage({ params }: { params: Params }) {
  return (
    <main className="min-h-screen bg-neutral-950 p-8 text-white">
      <div className="mx-auto max-w-3xl">
        <Suspense fallback={<p className="text-neutral-500">Đang tải nghệ sĩ...</p>}>
          <ArtistContent params={params} />
        </Suspense>
      </div>
    </main>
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
      <div className="mb-8 flex items-center gap-6">
        {artist.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={artist.imageUrl} alt="" className="h-36 w-36 rounded-full object-cover" />
        ) : (
          <div className="h-36 w-36 rounded-full bg-neutral-800" />
        )}
        <div>
          <p className="text-sm uppercase text-neutral-400">Nghệ sĩ</p>
          <h1 className="text-3xl font-bold">{artist.name}</h1>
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
                <Link href={`/albums/${a.id}`} className="block rounded-lg bg-neutral-900 p-3 hover:bg-neutral-800">
                  {a.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.coverUrl} alt="" className="mb-2 aspect-square w-full rounded object-cover" />
                  ) : (
                    <div className="mb-2 aspect-square w-full rounded bg-neutral-800" />
                  )}
                  <p className="truncate font-medium">{a.title}</p>
                  {a.releaseDate && (
                    <p className="text-sm text-neutral-400">{new Date(a.releaseDate).getFullYear()}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}