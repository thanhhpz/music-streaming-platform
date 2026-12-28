import Link from 'next/link';
import { CoverImage } from '@/components/cover-image';
import type { Album, Artist } from '@/types/music';

// Ô lưới 2 cột (điện thoại), 3 cột (từ 640px), 4 cột (từ 768px) trong khung tối đa khoảng 900px
const CARD_SIZES = '(min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw';

export function ArtistCard({ artist }: { artist: Artist }) {
  return (
    <Link href={`/artists/${artist.id}`} className="block rounded-lg bg-neutral-900 p-3 text-center hover:bg-neutral-800">
      <CoverImage
        src={artist.imageUrl}
        fallback="user"
        sizes={CARD_SIZES}
        className="mb-2 aspect-square w-full rounded-full"
      />
      <p className="truncate font-medium">{artist.name}</p>
      <p className="text-sm text-neutral-400">Nghệ sĩ</p>
    </Link>
  );
}

export function AlbumCard({ album }: { album: Album }) {
  const subtitle =
    album.artist?.name ?? (album.releaseDate ? String(new Date(album.releaseDate).getFullYear()) : 'Album');
  return (
    <Link href={`/albums/${album.id}`} className="block rounded-lg bg-neutral-900 p-3 hover:bg-neutral-800">
      <CoverImage src={album.coverUrl} sizes={CARD_SIZES} className="mb-2 aspect-square w-full rounded" />
      <p className="truncate font-medium">{album.title}</p>
      <p className="truncate text-sm text-neutral-400">{subtitle}</p>
    </Link>
  );
}