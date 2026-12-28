'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pagination } from '@/components/pagination';
import { RequireAuth } from '@/components/require-auth';
import { SongList } from '@/components/song-list';
import { api } from '@/lib/api';
import { qk } from '@/lib/query-keys';
import { toast } from '@/stores/toast';
import type { HistoryItem, Paginated, PlaylistSummary, Song } from '@/types/music';
import { SongListSkeleton } from '@/components/ui/skeleton';
import { EmptyState, QueryStatus } from '@/components/ui/states';

type Tab = 'playlists' | 'likes' | 'history';
const LIMIT = 20;

const TABS: { id: Tab; label: string }[] = [
  { id: 'playlists', label: 'Playlist' },
  { id: 'likes', label: 'Đã thích' },
  { id: 'history', label: 'Lịch sử' },
];

export default function LibraryPage() {
  const [tab, setTab] = useState<Tab>('playlists');

  return (
    <RequireAuth>
      <main id="main" className="mx-auto max-w-4xl px-4 py-6 text-white sm:p-8">        <h1 className="mb-6 text-2xl font-bold">Thư viện</h1>

        <div role="tablist" className="mb-6 flex gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm ${tab === t.id ? 'bg-green-500 font-semibold text-black' : 'bg-neutral-800 hover:bg-neutral-700'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'playlists' && <PlaylistsTab />}
        {tab === 'likes' && <LikesTab />}
        {tab === 'history' && <HistoryTab />}
      </main>
    </RequireAuth>
  );
}

function PlaylistsTab() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [name, setName] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: qk.playlistsMinePage(page),
    queryFn: () => api<Paginated<PlaylistSummary>>(`/playlists?limit=${LIMIT}&page=${page}`),
    placeholderData: keepPreviousData,
  });

  const create = useMutation({
    mutationFn: (body: { name: string; isPublic: boolean }) =>
      api('/playlists', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: () => {
      setName('');
      setIsPublic(false);
      toast.info('Đã tạo playlist');
      qc.invalidateQueries({ queryKey: ['playlists'] });
    },
    onError: (err) => toast.error(err.message),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) create.mutate({ name: trimmed, isPublic });
  }

  return (
    <div>
      <form onSubmit={onSubmit} className="mb-6 flex flex-wrap items-center gap-3 rounded-xl bg-neutral-900 p-4">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          placeholder="Tên playlist mới"
          className="min-w-0 flex-1 rounded border border-neutral-700 bg-neutral-800 px-3 py-2 outline-none focus:border-green-500"
        />
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          Công khai
        </label>
        <button
          type="submit"
          disabled={create.isPending || !name.trim()}
          className="rounded-full bg-green-500 px-5 py-2 text-sm font-semibold text-black hover:bg-green-400 disabled:opacity-50"
        >
          Tạo
        </button>
      </form>

      {/* {isLoading && <p className="text-neutral-500">Đang tải...</p>}
      {error && <p className="text-red-400">{error.message}</p>} */}
      <QueryStatus isLoading={isLoading} error={error} onRetry={() => refetch()} skeleton={<SongListSkeleton rows={4} />} />
      {/* {data?.data.length === 0 && <p className="text-neutral-500">Bạn chưa có playlist nào.</p>} */}
      {data?.data.length === 0 && (
        <EmptyState
          title="Bạn chưa có playlist nào"
          hint="Tạo playlist ở ô phía trên."
        />
      )}

      <ul className="grid gap-3 sm:grid-cols-2">
        {data?.data.map((p) => (
          <li key={p.id}>
            <Link href={`/playlists/${p.id}`} className="block rounded-lg bg-neutral-900 p-4 hover:bg-neutral-800">
              <p className="truncate font-semibold">{p.name}</p>
              <p className="mt-1 text-sm text-neutral-400">
                {p.songCount} bài · {p.isPublic ? 'Công khai' : 'Riêng tư'}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      {data && <Pagination page={page} total={data.meta.total} limit={LIMIT} onChange={setPage} />}
    </div>
  );
}

function LikesTab() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: qk.libraryLikes(page),
    queryFn: () => api<Paginated<Song>>(`/me/likes?limit=${LIMIT}&page=${page}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div>
      {/* {isLoading && <p className="text-neutral-500">Đang tải...</p>}
      {error && <p className="text-red-400">{error.message}</p>} */}
      <QueryStatus isLoading={isLoading} error={error} onRetry={() => refetch()} skeleton={<SongListSkeleton rows={4} />} />
      {data && (
        <>
          <p className="mb-4 text-sm text-neutral-400">{data.meta.total} bài hát đã thích</p>
          <SongList songs={data.data} />
          <Pagination page={page} total={data.meta.total} limit={LIMIT} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function HistoryTab() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: qk.libraryHistory(page),
    queryFn: () => api<Paginated<HistoryItem>>(`/me/history?limit=${LIMIT}&page=${page}`),
    placeholderData: keepPreviousData,
  });

  // Một bài có thể được nghe nhiều lần: giữ lần gần nhất để id luôn duy nhất
  // (SongList và hàng đợi cần id không trùng). Map giữ thứ tự xuất hiện đầu tiên.
  const songs = data ? [...new Map(data.data.map((h) => [h.song.id, h.song])).values()] : [];

  return (
    <div>
      {/* {isLoading && <p className="text-neutral-500">Đang tải...</p>}
      {error && <p className="text-red-400">{error.message}</p>} */}
      <QueryStatus isLoading={isLoading} error={error} onRetry={() => refetch()} skeleton={<SongListSkeleton rows={4} />} />
      {data && (
        <>
          <p className="mb-4 text-sm text-neutral-400">Nghe gần đây (mới nhất trước)</p>
          <SongList songs={songs} />
          <Pagination page={page} total={data.meta.total} limit={LIMIT} onChange={setPage} />
        </>
      )}
    </div>
  );
}