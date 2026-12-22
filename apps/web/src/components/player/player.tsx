'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { selectCurrentSong, usePlayerStore } from '@/stores/player';
import { ProgressBar } from './progress-bar';
import { VolumeControl } from './volume-control';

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

  // Lưu cả id bài lỗi để lỗi của bài này không hiện sang bài khác
  const [error, setError] = useState<{ id: string; message: string } | null>(null);
  const errorMessage = error && error.id === songId ? error.message : '';

  // 1) Đồng bộ ý định phát/dừng và bài hát vào thẻ audio.
  //    Khi đổi bài, React đã cập nhật src trước khi effect chạy.
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !songId) return;
    if (isPlaying) {
      a.play().catch((e: DOMException) => {
        // AbortError: bị lệnh load/pause khác ngắt, bình thường.
        // NotAllowedError (autoplay bị chặn) hoặc lỗi khác: trả UI về "đang dừng"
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
    // Bài đã hết (audio đang dừng) mà store vẫn "đang phát": cho phát lại từ đầu
    if (usePlayerStore.getState().isPlaying && a.paused) {
      a.play().catch(() => usePlayerStore.getState().pause());
    }
  }, [seekTarget]);

  return (
    <>
      {/* Luôn render thẻ audio để các effect ở trên luôn có phần tử để điều khiển */}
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
            </div>

            {/* Giữa: nút điều khiển và thanh tua */}
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-5">
                <button
                  onClick={toggleShuffle}
                  aria-label="Xáo trộn"
                  aria-pressed={shuffle}
                  className={shuffle ? 'text-green-400' : iconBtn}
                >
                  <Shuffle size={18} />
                </button>
                <button onClick={prev} aria-label="Bài trước" className={iconBtn}>
                  <SkipBack size={22} />
                </button>
                <button
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black hover:scale-105"
                >
                  {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                </button>
                <button onClick={next} aria-label="Bài sau" className={iconBtn}>
                  <SkipForward size={22} />
                </button>
                <button
                  onClick={cycleRepeat}
                  aria-label={`Lặp lại: ${repeat === 'off' ? 'tắt' : repeat === 'all' ? 'tất cả' : 'một bài'}`}
                  className={repeat !== 'off' ? 'text-green-400' : iconBtn}
                >
                  {repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
                </button>
              </div>
              <ProgressBar fallbackDuration={song.duration} />
            </div>

            {/* Phải: âm lượng (ẩn trên điện thoại) */}
            <div className="hidden justify-end md:flex">
              <VolumeControl />
            </div>
          </div>
        </div>
      )}
    </>
  );
}