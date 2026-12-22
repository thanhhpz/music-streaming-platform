'use client';

import { Pause, Play } from 'lucide-react';
import { selectCurrentSong, usePlayerStore } from '@/stores/player';
import { formatDuration } from '@/lib/format';
import type { Song } from '@/types/music';

export function SongList({ songs }: { songs: Song[] }) {
  const current = usePlayerStore(selectCurrentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playQueue = usePlayerStore((s) => s.playQueue);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  function onPlay(index: number) {
    const song = songs[index];
    if (current?.id === song.id) togglePlay(); // bài đang phát: bấm để dừng/phát tiếp
    else playQueue(songs, index); // bài khác: đặt cả danh sách làm hàng đợi, bắt đầu từ bài này
  }

  return (
    <div>
      <button
        onClick={() => playQueue(songs, 0)}
        disabled={songs.length === 0}
        className="mb-4 rounded-full bg-green-500 px-5 py-2 text-sm font-semibold text-black hover:bg-green-400 disabled:opacity-50"
      >
        Phát tất cả
      </button>

      <ul className="space-y-2">
        {songs.map((song, index) => {
          const active = current?.id === song.id;
          return (
            <li
              key={song.id}
              className="flex items-center gap-3 rounded-lg bg-neutral-900 p-3"
            >
              <button
                onClick={() => onPlay(index)}
                aria-label={active && isPlaying ? `Tạm dừng ${song.title}` : `Phát ${song.title}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-800 hover:bg-green-500 hover:text-black"
              >
                {active && isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
              </button>

              {song.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={song.coverUrl} alt="" className="h-12 w-12 shrink-0 rounded object-cover" />
              ) : (
                <div className="h-12 w-12 shrink-0 rounded bg-neutral-800" />
              )}

              <div className="min-w-0 flex-1">
                <p className={`truncate font-semibold ${active ? 'text-green-400' : ''}`}>
                  {song.title}
                </p>
                <p className="truncate text-sm text-neutral-400">
                  {song.artist.name}
                  {song.album && ` · ${song.album.title}`}
                </p>
              </div>

              <span className="text-sm text-neutral-500">{formatDuration(song.duration)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}