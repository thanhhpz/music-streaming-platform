export interface Genre {
  id: string;
  name: string;
  slug: string;
}

export interface Song {
  id: string;
  title: string;
  audioUrl: string;
  coverUrl: string | null;
  duration: number;
  playCount: number;
  lyrics: string | null;
  createdAt: string;
  artist: { id: string; name: string };
  album: { id: string; title: string; coverUrl: string | null } | null;
  genres: Genre[];
}

export interface Artist {
  id: string;
  name: string;
  bio: string | null;
  imageUrl: string | null;
  createdAt: string;
}

export interface Album {
  id: string;
  title: string;
  coverUrl: string | null;
  releaseDate: string | null;
  artistId: string;
  artist?: { id: string; name: string };
}
export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

//bai hat khi api tra kem album/nghe si cha (thieu cac truong quan he)
export interface AlbumDetail extends Album {
  artist: { id: string; name: string };
  songs: Omit<Song, 'artist' | 'album' | 'genres'>[];
}

export interface ArtistDetail extends Artist {
  albums: Album[];
  songs: Omit<Song, 'artist' | 'genres'>[];
}

export interface PlaylistSummary {
  id: string;
  name: string;
  description: string | null;
  isPublic: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
  songCount: number;
}

export interface PlaylistDetail {
  id: string;
  name: string;
  description: string | null;
  isPublic: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
  owner: { id: string; username: string };
  songs: Song[]; // đã theo thứ tự position
}

export interface HistoryItem {
  id: string;
  playedAt: string;
  song: Song;
}

export interface SearchResponse {
  query: string;
  songs?: Paginated<Song>;
  artists?: Paginated<Artist>;
  albums?: Paginated<Album>; // Album đã có trường artist? tùy chọn
}