'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatDuration } from '@/lib/format';
import type { Paginated, Song } from '@/types/music';
import { CoverImage } from '@/components/cover-image';

const LIMIT = 10;

export default function AdminSongsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'songs', page],
    queryFn: () => api<Paginated<Song>>(`/songs?limit=${LIMIT}&page=${page}`),
    placeholderData: keepPreviousData, // chuyển trang không bị nháy trắng
  });

  const remove = useMutation({
    mutationFn: (id: string) => api(`/songs/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }),
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.meta.total / LIMIT)) : 1;

  // Xóa hết bài ở trang cuối thì lùi về trang trước
  useEffect(() => {
    if (data && data.data.length === 0 && page > 1) setPage(page - 1);
  }, [data, page]);

  function onDelete(song: Song) {
    if (window.confirm(`Xóa bài "${song.title}"? Thao tác này không hoàn tác được.`)) {
      remove.mutate(song.id);
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Bài hát {data && <span className="text-base font-normal text-neutral-500">({data.meta.total})</span>}
        </h1>
        <Link
          href="/admin/songs/new"
          className="rounded-full bg-green-500 px-4 py-2 text-sm font-semibold text-black hover:bg-green-400"
        >
          + Thêm bài hát
        </Link>
      </div>

      {remove.error && (
        <p className="mb-4 rounded bg-red-500/10 p-2 text-sm text-red-400">
          {remove.error.message}
        </p>
      )}
      {isLoading && <p className="text-neutral-500">Đang tải...</p>}
      {error && <p className="text-red-400">{error.message}</p>}

      {data && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-800 text-neutral-400">
                <tr>
                  <th className="py-2 pr-4">Bìa</th>
                  <th className="py-2 pr-4">Bài hát</th>
                  <th className="py-2 pr-4">Nghệ sĩ</th>
                  <th className="py-2 pr-4">Thời lượng</th>
                  <th className="py-2 pr-4">Lượt nghe</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {data.data.map((s) => (
                  <tr key={s.id} className="border-b border-neutral-900">
                    <td className="py-2 pr-4">
                      {s.coverUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <CoverImage src={s.coverUrl} sizes="40px" className="h-10 w-10 rounded" />) : (
                        <div className="h-10 w-10 rounded bg-neutral-800" />
                      )}
                    </td>
                    <td className="py-2 pr-4 font-medium">{s.title}</td>
                    <td className="py-2 pr-4 text-neutral-400">{s.artist.name}</td>
                    <td className="py-2 pr-4 text-neutral-400">{formatDuration(s.duration)}</td>
                    <td className="py-2 pr-4 text-neutral-400">{s.playCount}</td>
                    <td className="space-x-3 py-2 text-right">
                      <Link href={`/admin/songs/${s.id}/edit`} className="text-green-400 hover:underline">
                        Sửa
                      </Link>
                      <button
                        onClick={() => onDelete(s)}
                        disabled={remove.isPending}
                        className="text-red-400 hover:underline disabled:opacity-50"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center gap-3 text-sm">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page <= 1}
              className="rounded border border-neutral-700 px-3 py-1 disabled:opacity-40"
            >
              Trước
            </button>
            <span className="text-neutral-400">
              Trang {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= totalPages}
              className="rounded border border-neutral-700 px-3 py-1 disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        </>
      )}
    </div>
  );
}