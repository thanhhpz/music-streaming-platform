'use client';

import Link from 'next/link';
import { ListEnd, ListStart, Pause, Play } from 'lucide-react';
import { AddToPlaylist } from '@/components/add-to-playlist';
import { CoverImage } from '@/components/cover-image';
import { LikeButton } from '@/components/like-button';
import { EmptyState } from '@/components/ui/states';
import { useSongPlayback } from '@/hooks/use-song-playback';
import { formatDuration } from '@/lib/format';
import { usePlayerStore } from '@/stores/player';
import type { Song } from '@/types/music';

function QueueButtons({ song }: { song: Song }) {
  const inQueue = usePlayerStore((s) => s.queue.some((q) => q.id === song.id));
  const addToQueue = usePlayerStore((s) => s.addToQueue);
  const cls = 'text-neutral-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-30';

  return (
    <>
      <button
        onClick={() => addToQueue(song, 'next')}
        disabled={inQueue}
        title={inQueue ? 'Đã có trong hàng đợi' : 'Phát tiếp theo'}
        aria-label={`Phát tiếp theo: ${song.title}`}
        className={cls}
      >
        <ListStart size={18} />
      </button>
      <button
        onClick={() => addToQueue(song, 'end')}
        disabled={inQueue}
        title={inQueue ? 'Đã có trong hàng đợi' : 'Thêm vào cuối hàng đợi'}
        aria-label={`Thêm vào cuối hàng đợi: ${song.title}`}
        className={cls}
      >
        <ListEnd size={18} />
      </button>
    </>
  );
}

export function SongList({ songs }: { songs: Song[] }) {
  const { currentId, isPlaying, playAt, playAll } = useSongPlayback(songs);

  if (songs.length === 0) {
    return <EmptyState title="Chưa có bài hát nào" />;
  }

  return (
    <div>
      <button
        onClick={playAll}
        className="mb-4 rounded-full bg-green-500 px-5 py-2 text-sm font-semibold text-black hover:bg-green-400"
      >
        Phát tất cả
      </button>

      <ul className="space-y-2">
        {songs.map((song, index) => {
          const active = currentId === song.id;
          return (
            <li key={song.id} className="flex items-center gap-2 rounded-lg bg-neutral-900 p-2 sm:gap-3 sm:p-3">
              <button
                onClick={() => playAt(index)}
                aria-label={active && isPlaying ? `Tạm dừng ${song.title}` : `Phát ${song.title}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-800 hover:bg-green-500 hover:text-black"
              >
                {active && isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
              </button>

              <CoverImage src={song.coverUrl} sizes="48px" className="h-10 w-10 shrink-0 rounded sm:h-12 sm:w-12" />

              {/* min-w-0 để truncate hoạt động trong flex */}
              <div className="min-w-0 flex-1">
                <p className={`truncate font-semibold ${active ? 'text-green-400' : ''}`}>{song.title}</p>
                <p className="truncate text-sm text-neutral-400">
                  <Link href={`/artists/${song.artist.id}`} className="hover:underline">
                    {song.artist.name}
                  </Link>
                  {song.album && (
                    <>
                      {' · '}
                      <Link href={`/albums/${song.album.id}`} className="hover:underline">
                        {song.album.title}
                      </Link>
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <LikeButton songId={song.id} />
                <AddToPlaylist song={song} />
                {/* Điện thoại chật: nút hàng đợi và thời lượng chỉ hiện từ 640px */}
                <div className="hidden items-center gap-3 sm:flex">
                  <QueueButtons song={song} />
                </div>
              </div>
              <span className="hidden w-10 text-right text-sm text-neutral-500 sm:block">
                {formatDuration(song.duration)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}