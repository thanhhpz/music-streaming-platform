'use client';

import { FormEvent, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { cleanFormData } from '@/lib/form';
import type { Album, Artist, Paginated } from '@/types/music';
import { CoverImage } from '@/components/cover-image';

const inputCls =
  'w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 outline-none focus:border-green-500';

export default function AdminAlbumsPage() {
  const qc = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);

  const albums = useQuery({
    queryKey: ['admin', 'albums'],
    queryFn: () => api<Paginated<Album>>('/albums?limit=50'),
  });
  const artists = useQuery({
    queryKey: ['artists', 'all'],
    queryFn: () => api<Paginated<Artist>>('/artists?limit=50'),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['admin'] });
    qc.invalidateQueries({ queryKey: ['albums'] });
  };

  const create = useMutation({
    mutationFn: (fd: FormData) => api<Album>('/albums', { method: 'POST', body: fd }),
    onSuccess: () => {
      formRef.current?.reset();
      refresh();
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api(`/albums/${id}`, { method: 'DELETE' }),
    onSuccess: refresh,
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // releaseDate để trống phải bị xóa: chuỗi rỗng không phải ngày hợp lệ với backend
    create.mutate(cleanFormData(new FormData(e.currentTarget)));
  }

  function onDelete(a: Album) {
    if (window.confirm(`Xóa album "${a.title}"? Các bài hát vẫn được giữ lại.`)) {
      remove.mutate(a.id);
    }
  }

  const err = create.error?.message || remove.error?.message;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Album</h1>

      <form ref={formRef} onSubmit={onSubmit} className="mb-8 max-w-md space-y-3 rounded-xl bg-neutral-900 p-4">
        <h2 className="font-semibold">Thêm album</h2>
        {err && <p className="rounded bg-red-500/10 p-2 text-sm text-red-400">{err}</p>}
        <input name="title" required maxLength={200} placeholder="Tên album" className={inputCls} />
        <select name="artistId" required defaultValue="" className={inputCls}>
          <option value="">-- Chọn nghệ sĩ --</option>
          {artists.data?.data.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <div>
          <label className="mb-1 block text-sm text-neutral-400">Ngày phát hành (tùy chọn)</label>
          <input name="releaseDate" type="date" className={inputCls} />
        </div>
        <input name="cover" type="file" accept="image/png,image/jpeg,image/webp" className="block w-full text-sm" />
        <button
          type="submit"
          disabled={create.isPending}
          className="rounded-full bg-green-500 px-5 py-2 text-sm font-semibold text-black hover:bg-green-400 disabled:opacity-50"
        >
          {create.isPending ? 'Đang lưu...' : 'Thêm'}
        </button>
      </form>

      {albums.isLoading && <p className="text-neutral-500">Đang tải...</p>}
      {albums.error && <p className="text-red-400">{albums.error.message}</p>}

      <ul className="space-y-2">
        {albums.data?.data.map((a) => (
          <li key={a.id} className="flex items-center gap-4 rounded-lg bg-neutral-900 p-3">
            {a.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <CoverImage src={a.coverUrl} sizes="48px" className="h-12 w-12 shrink-0 rounded" />) : (
              <div className="h-12 w-12 rounded bg-neutral-800" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium">{a.title}</p>
              <p className="text-sm text-neutral-400">{a.artist?.name}</p>
            </div>
            <button
              onClick={() => onDelete(a)}
              disabled={remove.isPending}
              className="text-sm text-red-400 hover:underline disabled:opacity-50"
            >
              Xóa
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}