'use client';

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

export default function PlaylistPage() {
  const { id } = useParams<{ id: string }>();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  const { data: playlist, isLoading, error } = useQuery({
    // Khóa có id người xem: chủ và khách không dùng chung dữ liệu cache
    queryKey: qk.playlistDetail(id, user?.id ?? 'guest'),
    queryFn: () => api<PlaylistDetail>(`/playlists/${id}`),
    // Chờ biết người dùng là ai rồi mới gọi, nếu không chủ playlist riêng tư sẽ nhận 404 oan
    enabled: status !== 'loading',
  });

  let body: React.ReactNode;
  if (status === 'loading' || isLoading) {
    body = <p className="text-neutral-500">Đang tải...</p>;
  } else if (error instanceof ApiError && error.status === 404) {
    body = (
      <div>
        <h1 className="text-2xl font-bold">Không tìm thấy playlist</h1>
        <p className="mt-2 text-neutral-400">Playlist không tồn tại, hoặc đang ở chế độ riêng tư.</p>
        <Link href="/" className="mt-4 inline-block text-green-400 hover:underline">
          Về trang chủ
        </Link>
      </div>
    );
  } else if (error) {
    body = <p className="text-red-400">{error.message}</p>;
  } else if (playlist) {
    const isOwner = user?.id === playlist.userId;
    body = (
      <>
        <PlaylistHeader playlist={playlist} isOwner={isOwner} />
        {playlist.songs.length === 0 ? (
          <p className="text-neutral-500">
            Playlist trống. Bấm biểu tượng thêm vào playlist ở bất kỳ bài hát nào để thêm bài.
          </p>
        ) : isOwner ? (
          <OwnerSongList playlist={playlist} />
        ) : (
          <SongList songs={playlist.songs} />
        )}
      </>
    );
  }

  return (
    // <main className="min-h-screen bg-neutral-950 p-8 text-white">
    //   <div className="mx-auto max-w-3xl">{body}</div>
    // </main>
    <PageShell>{body}</PageShell>
  );
}