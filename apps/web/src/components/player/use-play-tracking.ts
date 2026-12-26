import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { selectCurrentSong, usePlayerStore } from '@/stores/player';

const MAX_THRESHOLD_S = 30; // nghe đủ 30 giây (hoặc nửa bài nếu bài ngắn) thì tính một lượt
const MAX_NATURAL_STEP_S = 1.5; // bước tiến lớn hơn mức này là tua, không phải đang nghe

export function usePlayTracking() {
  const qc = useQueryClient();

  useEffect(() => {
    // Biến của một "phiên nghe": nằm trong closure, không cần React render lại
    let trackedId: string | null = null;
    let lastTime = 0;
    let listened = 0; // tổng số giây nghe thật
    let reported = false;

    // subscribe chạy mỗi khi store đổi (kể cả setTime ~4 lần mỗi giây), nên phải nhẹ
    return usePlayerStore.subscribe((s) => {
      const song = selectCurrentSong(s);
      const id = song?.id ?? null;

      if (id !== trackedId) {
        // Đổi bài: bắt đầu đo lại từ đầu
        trackedId = id;
        lastTime = s.currentTime;
        listened = 0;
        reported = false;
        return;
      }
      if (!song) return;

      const delta = s.currentTime - lastTime;
      lastTime = s.currentTime;

      // Quay về đầu bài (lặp một bài, hoặc bấm phát lại): tính là một lượt nghe mới
      if (delta < -1 && s.currentTime < 1) {
        listened = 0;
        reported = false;
        return;
      }
      if (reported || !s.isPlaying) return;

      if (delta > 0 && delta <= MAX_NATURAL_STEP_S) listened += delta;

      const total = s.duration > 0 ? s.duration : song.duration;
      if (listened >= Math.min(MAX_THRESHOLD_S, total / 2)) {
        reported = true; // đánh dấu trước để không gửi hai lần
        if (useAuthStore.getState().status !== 'authenticated') return; // khách: không ghi
        api('/history', { method: 'POST', body: JSON.stringify({ songId: song.id }) })
          .then(() => qc.invalidateQueries({ queryKey: ['library', 'history'] }))
          .catch(() => {
            // Ghi lịch sử là việc phụ: lỗi thì im lặng, không làm phiền người đang nghe
          });
      }
    });
  }, [qc]);
}