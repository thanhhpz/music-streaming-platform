'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { CoverImage } from '@/components/cover-image';
import { LikeButton } from '@/components/like-button';
import { selectCurrentSong, usePlayerStore } from '@/stores/player';
import { ProgressBar } from './progress-bar';
import { VolumeControl } from './volume-control';
import { QueuePanel } from './queue-panel';
import { useKeyboardShortcuts } from './use-keyboard-shortcuts';
import { useMediaSession } from './use-media-session';
import { usePlayTracking } from './use-play-tracking';

const iconBtn = 'rounded p-1.5 text-neutral-300 hover:text-white';

export function Player() {
  const audioRef = useRef<HTMLAudioElement>(null);

  const song = usePlayerStore(selectCurrentSong);
  const songId = song?.id;
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const volume = usePlayerStore((s) => s.volume);
  const muted = usePlayerStore((s) => s.muted);
  const seekTarget = usePlayerStore((s) => s.seekTarget);

  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);
  const setTime = usePlayerStore((s) => s.setTime);
  const setDuration = usePlayerStore((s) => s.setDuration);

  const [error, setError] = useState<{ id: string; message: string } | null>(null);
  const errorMessage = error && error.id === songId ? error.message : '';
  const [queueOpen, setQueueOpen] = useState(false);

  useKeyboardShortcuts();
  useMediaSession(song, isPlaying);
  usePlayTracking();

  // 1) Đồng bộ ý định phát/dừng và bài hát vào thẻ audio
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !songId) return;
    if (isPlaying) {
      a.play().catch((e: DOMException) => {
        if (e.name !== 'AbortError') usePlayerStore.getState().pause();
      });
    } else {
      a.pause();
    }
  }, [isPlaying, songId]);

  // 2) Âm lượng và tắt tiếng
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = volume;
    a.muted = muted;
  }, [volume, muted]);

  // 3) Thực hiện yêu cầu tua rồi xóa yêu cầu
  useEffect(() => {
    const a = audioRef.current;
    if (!a || seekTarget === null) return;
    a.currentTime = seekTarget;
    usePlayerStore.getState().clearSeek();
    if (usePlayerStore.getState().isPlaying && a.paused) {
      a.play().catch(() => usePlayerStore.getState().pause());
    }
  }, [seekTarget]);

  return (
    <>
      <audio
        ref={audioRef}
        src={song?.audioUrl}
        preload="metadata"
        loop={repeat === 'one'}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d)) setDuration(d);
        }}
        onPlay={() => usePlayerStore.getState().play()}
        onPause={(e) => {
          if (!e.currentTarget.ended) usePlayerStore.getState().pause();
        }}
        onEnded={next}
        onError={() => {
          if (!song) return;
          setError({ id: song.id, message: 'Không phát được bài này' });
          usePlayerStore.getState().pause();
        }}
      />

      {song && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-800 bg-neutral-950/95 px-3 py-2 text-white backdrop-blur md:px-4 md:py-3">
          {/* Điện thoại: 2 cột (thông tin | nút), thanh tua ở hàng dưới.
              Từ md: 3 cột x 2 hàng; thông tin và phần phải chiếm cả hai hàng, giữa là nút + thanh tua. */}
          <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 md:grid-cols-[1fr_2fr_1fr] md:grid-rows-2 md:gap-y-0">
            {/* Thông tin bài hát */}
            <div className="flex min-w-0 items-center gap-3 md:col-start-1 md:row-span-2 md:row-start-1">
              <CoverImage src={song.coverUrl} sizes="48px" className="h-10 w-10 shrink-0 rounded md:h-12 md:w-12" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{song.title}</p>
                <p className="truncate text-xs text-neutral-400">{song.artist.name}</p>
                {errorMessage && <p className="text-xs text-red-400">{errorMessage}</p>}
              </div>
              <LikeButton songId={song.id} size={20} />
            </div>

            {/* Nút điều khiển */}
            <div className="flex items-center justify-end gap-2 md:col-start-2 md:row-start-1 md:justify-center md:gap-5">
              <button
                onClick={toggleShuffle}
                aria-label="Xáo trộn"
                aria-pressed={shuffle}
                title="Xáo trộn (S)"
                className={`hidden md:inline-flex ${shuffle ? 'rounded p-1.5 text-green-400' : iconBtn}`}
              >
                <Shuffle size={18} />
              </button>
              <button onClick={prev} aria-label="Bài trước" title="Bài trước (P)" className={iconBtn}>
                <SkipBack size={22} />
              </button>
              <button
                onClick={togglePlay}
                aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
                title="Phát/Tạm dừng (Space)"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black hover:scale-105"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
              </button>
              <button onClick={next} aria-label="Bài sau" title="Bài sau (N)" className={iconBtn}>
                <SkipForward size={22} />
              </button>
              <button
                onClick={cycleRepeat}
                aria-label={`Lặp lại: ${repeat === 'off' ? 'tắt' : repeat === 'all' ? 'tất cả' : 'một bài'}`}
                title="Lặp lại (R)"
                className={`hidden md:inline-flex ${repeat !== 'off' ? 'rounded p-1.5 text-green-400' : iconBtn}`}
              >
                {repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
              </button>
              {/* Nút hàng đợi cho điện thoại (màn hình lớn có nút ở cột bên phải) */}
              <button
                onClick={() => setQueueOpen((v) => !v)}
                aria-label="Hàng đợi"
                aria-expanded={queueOpen}
                className={`md:hidden ${queueOpen ? 'rounded p-1.5 text-green-400' : iconBtn}`}
              >
                <ListMusic size={20} />
              </button>
            </div>

            {/* Thanh tua: điện thoại chiếm cả hàng dưới */}
            <div className="col-span-2 md:col-span-1 md:col-start-2 md:row-start-2">
              <ProgressBar fallbackDuration={song.duration} />
            </div>

            {/* Phải: hàng đợi và âm lượng (ẩn trên điện thoại vì máy có nút âm lượng riêng) */}
            <div className="hidden items-center justify-end gap-4 md:col-start-3 md:row-span-2 md:row-start-1 md:flex">
              <button
                onClick={() => setQueueOpen((v) => !v)}
                aria-label="Hàng đợi"
                aria-expanded={queueOpen}
                title="Hàng đợi"
                className={queueOpen ? 'rounded p-1.5 text-green-400' : iconBtn}
              >
                <ListMusic size={20} />
              </button>
              <VolumeControl />
            </div>
          </div>

          {queueOpen && <QueuePanel onClose={() => setQueueOpen(false)} />}
        </div>
      )}
    </>
  );
}