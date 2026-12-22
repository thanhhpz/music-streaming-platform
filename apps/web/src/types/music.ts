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