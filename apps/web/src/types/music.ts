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
  artist: { id: string; name: string };
  album: { id: string; title: string; coverUrl: string | null } | null;
  genres: Genre[];
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}