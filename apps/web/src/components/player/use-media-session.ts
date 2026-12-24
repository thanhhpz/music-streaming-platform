import { useEffect } from 'react';
import { usePlayerStore } from '@/stores/player';
import type { Song } from '@/types/music';

const supported = () => typeof navigator !== 'undefined' && 'mediaSession' in navigator;

export function useMediaSession(song: Song | null, isPlaying: boolean) {
  const duration = usePlayerStore((s) => s.duration);
  const seekTarget = usePlayerStore((s) => s.seekTarget);
  const songId = song?.id;

  // 1) Thông tin bài hát hiện trên màn hình khóa / bảng media
  useEffect(() => {
    if (!supported() || !song) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: song.title,
      artist: song.artist.name,
      album: song.album?.title ?? '',
      artwork: song.coverUrl ? [{ src: song.coverUrl }] : [],
    });
  }, [song]);

  // 2) Nhận lệnh từ phím media, tai nghe, màn hình khóa (đăng ký một lần)
  useEffect(() => {
    if (!supported()) return;
    const s = usePlayerStore.getState; // gọi s() mỗi lần để luôn lấy state mới nhất
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => s().play()],
      ['pause', () => s().pause()],
      ['previoustrack', () => s().prev()],
      ['nexttrack', () => s().next()],
      ['seekbackward', (d) => s().seekBy(-(d.seekOffset ?? 10))],
      ['seekforward', (d) => s().seekBy(d.seekOffset ?? 10)],
      [
        'seekto',
        (d) => {
          if (typeof d.seekTime === 'number') s().seek(d.seekTime);
        },
      ],
    ];
    for (const [action, handler] of handlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // trình duyệt không hỗ trợ hành động này: bỏ qua
      }
    }
    return () => {
      for (const [action] of handlers) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          // bỏ qua
        }
      }
    };
  }, []);

  // 3) Báo trạng thái đang phát/dừng
  useEffect(() => {
    if (!supported()) return;
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
  }, [isPlaying]);

  // 4) Báo vị trí để hệ điều hành vẽ thanh tiến trình.
  //    Chỉ cần cập nhật khi đổi bài, có thời lượng thật, đổi trạng thái, hoặc tua;
  //    giữa các lần đó hệ điều hành tự ước lượng theo tốc độ phát.
  useEffect(() => {
    if (!supported() || !songId || !(duration > 0)) return;
    try {
      const position = Math.min(usePlayerStore.getState().currentTime, duration);
      navigator.mediaSession.setPositionState({ duration, playbackRate: 1, position });
    } catch {
      // giá trị không hợp lệ hoặc không hỗ trợ: bỏ qua
    }
  }, [songId, duration, isPlaying, seekTarget]);
}