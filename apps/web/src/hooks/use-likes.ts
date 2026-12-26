'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { qk } from '@/lib/query-keys';
import { toast } from '@/stores/toast';
import { useAuthStore } from '@/stores/auth';

// Khai báo NGOÀI hook để tham chiếu ổn định: TanStack Query nhớ kết quả, không tạo Set mới mỗi lần render
const toSet = (ids: string[]) => new Set(ids);

export function useLikedSet() {
  const status = useAuthStore((s) => s.status);
  return useQuery({
    queryKey: qk.likedIds,
    queryFn: () => api<string[]>('/me/likes/ids'),
    enabled: status === 'authenticated', // khách không có danh sách tim
    staleTime: 5 * 60_000,
    select: toSet,
  });
}

export function useToggleLike() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ songId, like }: { songId: string; like: boolean }) =>
      api(`/songs/${songId}/like`, { method: like ? 'POST' : 'DELETE' }),

    // 1) Trước khi gửi: đổi giao diện ngay
    onMutate: async ({ songId, like }) => {
      await qc.cancelQueries({ queryKey: qk.likedIds }); // tránh lần tải cũ ghi đè bản lạc quan
      const previous = qc.getQueryData<string[]>(qk.likedIds); // chụp lại để hoàn tác
      qc.setQueryData<string[]>(qk.likedIds, (old = []) =>
        like
          ? old.includes(songId) ? old : [songId, ...old]
          : old.filter((id) => id !== songId),
      );
      return { previous };
    },

    // 2) Thất bại: hoàn tác và báo lỗi
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(qk.likedIds, ctx.previous);
      toast.error(err.message);
    },

    // 3) Xong (thành công hay lỗi): đồng bộ lại với server
    onSettled: () => {
      qc.invalidateQueries({ queryKey: qk.likedIds });
      qc.invalidateQueries({ queryKey: ['library', 'likes'] });
    },
  });
}