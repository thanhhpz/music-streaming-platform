'use client';

import { useEffect, useRef, useState } from 'react';
import { ListMusic, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { selectCurrentSong, usePlayerStore } from '@/stores/player';
import { ProgressBar } from './progress-bar';
import { VolumeControl } from './volume-control';
import { QueuePanel } from './queue-panel';
import { useKeyboardShortcuts } from './use-keyboard-shortcuts';
import { useMediaSession } from './use-media-session';
import { usePlayTracking } from './use-play-tracking';
import { LikeButton } from '../like-button';

const iconBtn = 'text-neutral-300 hover:text-white disabled:opacity-40';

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
        // Đồng bộ ngược: phím media, tai nghe, hệ điều hành tự dừng/phát
        onPlay={() => usePlayerStore.getState().play()}
        onPause={(e) => {
          // Hết bài thì trình duyệt bắn pause rồi mới bắn ended: bỏ qua để khỏi nháy trạng thái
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
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-800 bg-neutral-950/95 px-4 py-3 text-white backdrop-blur">
          <div className="mx-auto grid max-w-6xl items-center gap-3 md:grid-cols-[1fr_2fr_1fr]">
            {/* Trái: thông tin bài hát */}
            <div className="flex min-w-0 items-center gap-3">
              {song.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={song.coverUrl} alt="" className="h-12 w-12 shrink-0 rounded object-cover" />
              ) : (
                <div className="h-12 w-12 shrink-0 rounded bg-neutral-800" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{song.title}</p>
                <p className="truncate text-xs text-neutral-400">{song.artist.name}</p>
                {errorMessage && <p className="text-xs text-red-400">{errorMessage}</p>}
              </div>
              <LikeButton songId={song.id} size={20} />
            </div>

            {/* Giữa: nút điều khiển và thanh tua */}
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-5">
                <button
                  onClick={toggleShuffle}
                  aria-label="Xáo trộn"
                  aria-pressed={shuffle}
                  title="Xáo trộn (S)"
                  className={shuffle ? 'text-green-400' : iconBtn}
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
                  className={repeat !== 'off' ? 'text-green-400' : iconBtn}
                >
                  {repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
                </button>
                {/* Nút hàng đợi cho màn hình nhỏ (màn hình lớn có nút ở cột bên phải) */}
                <button
                  onClick={() => setQueueOpen((v) => !v)}
                  aria-label="Hàng đợi"
                  aria-expanded={queueOpen}
                  className={`md:hidden ${queueOpen ? 'text-green-400' : iconBtn}`}
                >
                  <ListMusic size={20} />
                </button>
              </div>
              <ProgressBar fallbackDuration={song.duration} />
            </div>

            {/* Phải: hàng đợi và âm lượng (ẩn trên điện thoại) */}
            <div className="hidden items-center justify-end gap-4 md:flex">
              <button
                onClick={() => setQueueOpen((v) => !v)}
                aria-label="Hàng đợi"
                aria-expanded={queueOpen}
                title="Hàng đợi"
                className={queueOpen ? 'text-green-400' : iconBtn}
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