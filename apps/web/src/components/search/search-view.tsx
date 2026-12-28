'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { AlbumCard, ArtistCard } from '@/components/cards';
import { Pagination } from '@/components/pagination';
import { SongList } from '@/components/song-list';
import { api } from '@/lib/api';
import { debounce } from '@/lib/debounce';
import { qk } from '@/lib/query-keys';
import type { SearchResponse } from '@/types/music';
import { EmptyState, ErrorState } from '../ui/states';
import { SongListSkeleton } from '../ui/skeleton';

const TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'songs', label: 'Bài hát' },
  { id: 'artists', label: 'Nghệ sĩ' },
  { id: 'albums', label: 'Album' },
] as const;
type Tab = (typeof TABS)[number]['id'];

const LIMIT = 20;
const isTab = (v: string | null): v is Tab => TABS.some((t) => t.id === v);

export function SearchView() {
  const router = useRouter();
  const params = useSearchParams();

  // URL là NGUỒN SỰ THẬT: từ khóa, tab, trang đều đọc từ đây
  const q = (params.get('q') ?? '').trim();
  const typeParam = params.get('type');
  const tab: Tab = isTab(typeParam) ? typeParam : 'all';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [value, setValue] = useState(params.get('q') ?? ''); // giá trị ô nhập (chỉ khởi tạo một lần)

  // Ghi ô nhập lên URL sau khi ngừng gõ 300ms; replace để việc gõ không làm đầy lịch sử
  const syncUrl = useMemo(
    () =>
      debounce((next: string) => {
        const sp = new URLSearchParams(window.location.search); // đọc URL tại thời điểm chạy
        const trimmed = next.trim();
        if (trimmed) sp.set('q', trimmed);
        else sp.delete('q');
        sp.delete('page'); // đổi từ khóa thì về trang 1
        const qs = sp.toString();
        router.replace(qs ? `/search?${qs}` : '/search');
      }, 300),
    [router],
  );
  useEffect(() => () => syncUrl.cancel(), [syncUrl]); // rời trang thì hủy lần hẹn đang chờ

  function hrefFor(next: { type?: Tab; page?: number }) {
    const sp = new URLSearchParams({ q });
    const t = next.type ?? tab;
    if (t !== 'all') sp.set('type', t);
    if (next.page && next.page > 1) sp.set('page', String(next.page));
    return `/search?${sp.toString()}`;
  }

  const { data, isFetching, error, refetch } = useQuery({
    queryKey: qk.search(q, tab, page),
    queryFn: () => {
      const sp = new URLSearchParams({ q, type: tab });
      if (tab !== 'all') {
        sp.set('page', String(page));
        sp.set('limit', String(LIMIT));
      }
      return api<SearchResponse>(`/search?${sp.toString()}`);
    },
    enabled: q.length > 0, // chưa có từ khóa thì không gọi
    placeholderData: keepPreviousData, // gõ tiếp thì giữ kết quả cũ, không nháy trắng
    staleTime: 60_000,
  });

  const songs = data?.songs;
  const artists = data?.artists;
  const albums = data?.albums;
  const hasAny = (songs?.meta.total ?? 0) + (artists?.meta.total ?? 0) + (albums?.meta.total ?? 0) > 0;

  return (
    <div className="text-white">
      <div className="relative mb-6">
        <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input
          autoFocus
          type="search"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            syncUrl(e.target.value);
          }}
          maxLength={100}
          placeholder="Tìm bài hát, nghệ sĩ, album..."
          aria-label="Tìm kiếm"
          className="w-full rounded-full border border-neutral-700 bg-neutral-900 py-3 pl-10 pr-4 outline-none focus:border-green-500"
        />
      </div>

      {q && (
        <nav className="mb-6 flex flex-wrap gap-2" aria-label="Loại kết quả">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={hrefFor({ type: t.id })}
              replace
              scroll={false}
              aria-current={tab === t.id ? 'page' : undefined}
              className={`rounded-full px-4 py-1.5 text-sm ${tab === t.id ? 'bg-green-500 font-semibold text-black' : 'bg-neutral-800 hover:bg-neutral-700'
                }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      )}

      {!q && <EmptyState title="Tìm kiếm" hint="Nhập từ khóa để tìm. Gõ không dấu cũng được." />}
      {error && <ErrorState message={error.message} onRetry={() => refetch()} />}
      {q && isFetching && !data && <SongListSkeleton rows={4} />}
      {q && data && isFetching && <p className="mb-4 text-sm text-neutral-500">Đang cập nhật...</p>}
      {q && data && !isFetching && !hasAny && (
        <EmptyState
          title={`Không tìm thấy kết quả cho “${q}”`}
          hint="Thử từ khóa ngắn hơn hoặc kiểm tra chính tả."
        />
      )}

      {artists && artists.data.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-xl font-bold">Nghệ sĩ</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {artists.data.map((a) => (
              <li key={a.id}>
                <ArtistCard artist={a} />
              </li>
            ))}
          </ul>
          {tab === 'all' && artists.meta.total > artists.data.length && (
            <Link href={hrefFor({ type: 'artists' })} className="mt-3 inline-block text-sm text-green-400 hover:underline">
              Xem tất cả {artists.meta.total} nghệ sĩ
            </Link>
          )}
          {tab === 'artists' && (
            <Pagination page={page} total={artists.meta.total} limit={LIMIT} onChange={(p) => router.push(hrefFor({ page: p }))} />
          )}
        </section>
      )}

      {albums && albums.data.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-xl font-bold">Album</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {albums.data.map((a) => (
              <li key={a.id}>
                <AlbumCard album={a} />
              </li>
            ))}
          </ul>
          {tab === 'all' && albums.meta.total > albums.data.length && (
            <Link href={hrefFor({ type: 'albums' })} className="mt-3 inline-block text-sm text-green-400 hover:underline">
              Xem tất cả {albums.meta.total} album
            </Link>
          )}
          {tab === 'albums' && (
            <Pagination page={page} total={albums.meta.total} limit={LIMIT} onChange={(p) => router.push(hrefFor({ page: p }))} />
          )}
        </section>
      )}

      {songs && songs.data.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Bài hát</h2>
          <SongList songs={songs.data} />
          {tab === 'all' && songs.meta.total > songs.data.length && (
            <Link href={hrefFor({ type: 'songs' })} className="mt-3 inline-block text-sm text-green-400 hover:underline">
              Xem tất cả {songs.meta.total} bài hát
            </Link>
          )}
          {tab === 'songs' && (
            <Pagination page={page} total={songs.meta.total} limit={LIMIT} onChange={(p) => router.push(hrefFor({ page: p }))} />
          )}
        </section>
      )}
    </div>
  );
}