'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { qk } from '@/lib/query-keys';
import { toast } from '@/stores/toast';
import { useSongPlayback } from '@/hooks/use-song-playback';
import type { PlaylistDetail } from '@/types/music';

const inputCls =
  'w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 outline-none focus:border-green-500';

// Chỉ được dựng khi bấm "Sửa", nên mỗi lần mở đều lấy giá trị mới nhất làm giá trị đầu
function EditForm({ playlist, onDone }: { playlist: PlaylistDetail; onDone: () => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState(playlist.name);
  const [description, setDescription] = useState(playlist.description ?? '');
  const [isPublic, setIsPublic] = useState(playlist.isPublic);

  const save = useMutation({
    mutationFn: () =>
      api(`/playlists/${playlist.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: name.trim(), description, isPublic }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['playlists'] });
      onDone();
    },
    onError: (err) => toast.error(err.message),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim()) save.mutate();
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-3">
      <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required className={inputCls} />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        maxLength={500}
        rows={3}
        placeholder="Mô tả (tùy chọn)"
        className={inputCls}
      />
      <label className="flex items-center gap-2 text-sm text-neutral-300">
        <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
        Công khai (ai có đường dẫn cũng xem được)
      </label>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-full bg-green-500 px-5 py-2 text-sm font-semibold text-black hover:bg-green-400 disabled:opacity-50"
        >
          Lưu
        </button>
        <button type="button" onClick={onDone} className="text-sm text-neutral-400 hover:text-white">
          Hủy
        </button>
      </div>
    </form>
  );
}

export function PlaylistHeader({
  playlist,
  isOwner,
}: {
  playlist: PlaylistDetail;
  isOwner: boolean;
}) {
  const router = useRouter();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const { playAll } = useSongPlayback(playlist.songs);

  const remove = useMutation({
    mutationFn: () => api(`/playlists/${playlist.id}`, { method: 'DELETE' }),
    onSuccess: () => {
      toast.info('Đã xóa playlist');
      router.push('/library');
      // Chỉ làm mới danh sách; xóa hẳn trang chi tiết khỏi cache để khỏi tải lại và gặp 404
      qc.removeQueries({ queryKey: ['playlists', 'detail', playlist.id] });
      qc.invalidateQueries({ queryKey: qk.playlistsMine });
    },
    onError: (err) => toast.error(err.message),
  });

  function onDelete() {
    if (window.confirm(`Xóa playlist "${playlist.name}"? Thao tác này không hoàn tác được.`)) {
      remove.mutate();
    }
  }

  if (editing) {
    return (
      <div className="mb-8">
        <EditForm playlist={playlist} onDone={() => setEditing(false)} />
      </div>
    );
  }

  return (
    <div className="mb-8">
      <p className="text-sm uppercase text-neutral-400">
        Playlist · {playlist.isPublic ? 'Công khai' : 'Riêng tư'}
      </p>
      <h1 className="text-3xl font-bold">{playlist.name}</h1>
      {playlist.description && <p className="mt-2 max-w-xl text-neutral-400">{playlist.description}</p>}
      <p className="mt-2 text-sm text-neutral-500">
        {isOwner ? 'Của bạn' : `Của ${playlist.owner.username}`} · {playlist.songs.length} bài
      </p>

      <div className="mt-4 flex items-center gap-4">
        <button
          onClick={playAll}
          disabled={playlist.songs.length === 0}
          className="rounded-full bg-green-500 px-5 py-2 text-sm font-semibold text-black hover:bg-green-400 disabled:opacity-50"
        >
          Phát tất cả
        </button>
        {isOwner && (
          <>
            <button onClick={() => setEditing(true)} className="text-sm text-neutral-300 hover:text-white">
              Sửa
            </button>
            <button
              onClick={onDelete}
              disabled={remove.isPending}
              className="text-sm text-red-400 hover:underline disabled:opacity-50"
            >
              Xóa playlist
            </button>
          </>
        )}
      </div>
    </div>
  );
}