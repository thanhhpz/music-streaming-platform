'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { SongForm } from '@/components/song-form';
import { api } from '@/lib/api';
import type { Song } from '@/types/music';

export default function EditSongPage() {
  const { id } = useParams<{ id: string }>();
  const { data: song, isLoading, error } = useQuery({
    queryKey: ['admin', 'song', id],
    queryFn: () => api<Song>(`/songs/${id}`),
  });

  if (isLoading) return <p className="text-neutral-500">dang tai...</p>;
  if (error || !song) return <p className="text-red-400">khong tim thay bai hat</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">sua bai hat</h1>
      <SongForm song={song} />
    </div>
  );
}