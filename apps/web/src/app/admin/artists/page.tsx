'use client';

import { FormEvent, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { cleanFormData } from '@/lib/form';
import type { Artist, Paginated } from '@/types/music';
import { CoverImage } from '@/components/cover-image';

const inputCls =
  'w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 outline-none focus:border-green-500';

export default function AdminArtistsPage() {
  const qc = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'artists'],
    queryFn: () => api<Paginated<Artist>>('/artists?limit=50'),
  });

  const create = useMutation({
    mutationFn: (fd: FormData) => api<Artist>('/artists', { method: 'POST', body: fd }),
    onSuccess: () => {
      formRef.current?.reset();
      qc.invalidateQueries({ queryKey: ['admin'] });
      qc.invalidateQueries({ queryKey: ['artists'] }); // làm mới cả ô chọn trong form bài hát
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api(`/artists/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin'] });
      qc.invalidateQueries({ queryKey: ['artists'] });
    },
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    create.mutate(cleanFormData(new FormData(e.currentTarget)));
  }

  function onDelete(a: Artist) {
    if (window.confirm(`Xóa nghệ sĩ "${a.name}"? Toàn bộ album và bài hát của họ cũng bị xóa.`)) {
      remove.mutate(a.id);
    }
  }

  const err = create.error?.message || remove.error?.message;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Nghệ sĩ</h1>

      <form ref={formRef} onSubmit={onSubmit} className="mb-8 max-w-md space-y-3 rounded-xl bg-neutral-900 p-4">
        <h2 className="font-semibold">Thêm nghệ sĩ</h2>
        {err && <p className="rounded bg-red-500/10 p-2 text-sm text-red-400">{err}</p>}
        <input name="name" required maxLength={100} placeholder="Tên nghệ sĩ" className={inputCls} />
        <textarea name="bio" rows={3} maxLength={2000} placeholder="Giới thiệu (tùy chọn)" className={inputCls} />
        <input name="image" type="file" accept="image/png,image/jpeg,image/webp" className="block w-full text-sm" />
        <button
          type="submit"
          disabled={create.isPending}
          className="rounded-full bg-green-500 px-5 py-2 text-sm font-semibold text-black hover:bg-green-400 disabled:opacity-50"
        >
          {create.isPending ? 'Đang lưu...' : 'Thêm'}
        </button>
      </form>

      {isLoading && <p className="text-neutral-500">Đang tải...</p>}
      {error && <p className="text-red-400">{error.message}</p>}

      <ul className="space-y-2">
        {data?.data.map((a) => (
          <li key={a.id} className="flex items-center gap-4 rounded-lg bg-neutral-900 p-3">
            {a.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <CoverImage src={a.imageUrl} fallback="user" sizes="48px" className="h-12 w-12 shrink-0 rounded-full" />) : (
              <div className="h-12 w-12 rounded-full bg-neutral-800" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium">{a.name}</p>
              {a.bio && <p className="truncate text-sm text-neutral-400">{a.bio}</p>}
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