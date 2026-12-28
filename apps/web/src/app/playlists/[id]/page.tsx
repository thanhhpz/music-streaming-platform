'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { OwnerSongList } from '@/components/playlist/owner-song-list';
import { PlaylistHeader } from '@/components/playlist/playlist-header';
import { SongList } from '@/components/song-list';
import { ApiError, api } from '@/lib/api';
import { qk } from '@/lib/query-keys';
import { useAuthStore } from '@/stores/auth';
import type { PlaylistDetail } from '@/types/music';
import { PageShell } from '@/components/ui/page-shell';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { SongListSkeleton } from '@/components/ui/skeleton';

function PlaylistPageContent() {
  const { id } = useParams<{ id: string }>();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  const {
    data: playlist,
    isLoading,
    error,
    refetch,
  } = useQuery({
    // Khóa có id người xem: chủ và khách không dùng chung dữ liệu cache
    queryKey: qk.playlistDetail(id, user?.id ?? 'guest'),
    queryFn: () => api<PlaylistDetail>(`/playlists/${id}`),
    // Chờ biết người dùng là ai rồi mới gọi
    enabled: status !== 'loading',
  });

  let body: React.ReactNode;

  if (status === 'loading' || isLoading) {
    body = <SongListSkeleton rows={4} />;
  } else if (error instanceof ApiError && error.status === 404) {
    body = (
      <div>
        <h1 className="text-2xl font-bold">Không tìm thấy playlist</h1>
        <p className="mt-2 text-neutral-400">
          Playlist không tồn tại, hoặc đang ở chế độ riêng tư.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block text-green-400 hover:underline"
        >
          Về trang chủ
        </Link>
      </div>
    );
  } else if (error) {
    body = (
      <ErrorState
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  } else if (playlist) {
    const isOwner = user?.id === playlist.userId;

    body = (
      <>
        <PlaylistHeader playlist={playlist} isOwner={isOwner} />

        {playlist.songs.length === 0 ? (
          <EmptyState
            title="Playlist trống"
            hint="Bấm biểu tượng thêm vào playlist ở bất kỳ bài hát nào để thêm bài."
          />
        ) : isOwner ? (
          <OwnerSongList playlist={playlist} />
        ) : (
          <SongList songs={playlist.songs} />
        )}
      </>
    );
  }

  return <PageShell>{body}</PageShell>;
}

export default function PlaylistPage() {
  return (
    <Suspense
      fallback={
        <PageShell>
          <SongListSkeleton rows={4} />
        </PageShell>
      }
    >
      <PlaylistPageContent />
    </Suspense>
  );
}