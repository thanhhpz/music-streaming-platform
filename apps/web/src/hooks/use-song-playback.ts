import { selectCurrentSong, usePlayerStore } from '@/stores/player';
import type { Song } from '@/types/music';

export function useSongPlayback(songs: Song[]) {
  const current = usePlayerStore(selectCurrentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playQueue = usePlayerStore((s) => s.playQueue);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  function playAt(index: number) {
    const song = songs[index];
    if (current?.id === song.id) togglePlay(); // bài đang phát: dừng/phát tiếp
    else playQueue(songs, index); // bài khác: đặt cả danh sách làm hàng đợi
  }

  return {
    currentId: current?.id ?? null,
    isPlaying,
    playAt,
    playAll: () => playQueue(songs, 0),
  };
}