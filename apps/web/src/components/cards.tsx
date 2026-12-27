import Link from 'next/link';
import type { Album, Artist } from '@/types/music';

export function ArtistCard({ artist }: { artist: Artist }) {
  return (
    <Link href={`/artists/${artist.id}`} className="block rounded-lg bg-neutral-900 p-3 text-center hover:bg-neutral-800">
      {artist.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={artist.imageUrl} alt="" className="mb-2 aspect-square w-full rounded-full object-cover" />
      ) : (
        <div className="mb-2 aspect-square w-full rounded-full bg-neutral-800" />
      )}
      <p className="truncate font-medium">{artist.name}</p>
      <p className="text-sm text-neutral-400">Nghệ sĩ</p>
    </Link>
  );
}

export function AlbumCard({ album }: { album: Album }) {
  return (
    <Link href={`/albums/${album.id}`} className="block rounded-lg bg-neutral-900 p-3 hover:bg-neutral-800">
      {album.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={album.coverUrl} alt="" className="mb-2 aspect-square w-full rounded object-cover" />
      ) : (
        <div className="mb-2 aspect-square w-full rounded bg-neutral-800" />
      )}
      <p className="truncate font-medium">{album.title}</p>
      <p className="truncate text-sm text-neutral-400">{album.artist?.name ?? 'Album'}</p>
    </Link>
  );
}