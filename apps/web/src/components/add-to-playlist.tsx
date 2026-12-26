'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ListPlus } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { qk } from '@/lib/query-keys';
import { useAuthStore } from '@/stores/auth';
import { toast } from '@/stores/toast';
import type { Paginated, PlaylistSummary, Song } from '@/types/music';

export function AddToPlaylist({ song }: { song: Song }) {
  const router = useRouter();
  const qc = useQueryClient();
  const status = useAuthStore((s) => s.status);
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);

  // Chỉ tải danh sách khi menu mở và đã đăng nhập
  const { data, isLoading } = useQuery({
    queryKey: qk.playlistsMine,
    queryFn: () => api<Paginated<PlaylistSummary>>('/playlists?limit=50'),
    enabled: open && status === 'authenticated',
  });

  // Đóng menu khi bấm ra ngoài hoặc nhấn Escape
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const add = useMutation({
    mutationFn: (playlistId: string) =>
      api(`/playlists/${playlistId}/songs`, {
        method: 'POST',
        body: JSON.stringify({ songId: song.id }),
      }),
    onSuccess: () => {
      toast.info(`Đã thêm "${song.title}" vào playlist`);
      qc.invalidateQueries({ queryKey: ['playlists'] });
      setOpen(false);
    },
    // 409 "Bài hát đã có trong playlist" cũng hiện ở đây, với câu chữ từ backend
    onError: (err) => toast.error(err.message),
  });

  const createAndAdd = useMutation({
    mutationFn: async (name: string) => {
      const created = await api<{ id: string }>('/playlists', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });
      await api(`/playlists/${created.id}/songs`, {
        method: 'POST',
        body: JSON.stringify({ songId: song.id }),
      });
    },
    onSuccess: () => {
      toast.info('Đã tạo playlist và thêm bài hát');
      setNewName('');
      setOpen(false);
    },
    onError: (err) => toast.error(err.message),
    // Dù bước thêm bài lỗi, playlist có thể đã được tạo: luôn làm mới danh sách
    onSettled: () => qc.invalidateQueries({ queryKey: ['playlists'] }),
  });

  function onToggle() {
    if (status === 'loading') return;
    if (status === 'guest') {
      toast.info('Đăng nhập để dùng playlist');
      router.push('/login');
      return;
    }
    setOpen((v) => !v);
  }

  function onCreate(e: FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (name) createAndAdd.mutate(name);
  }

  const busy = add.isPending || createAndAdd.isPending;

  return (
    <div ref={wrapRef} className="relative">
      <button
        onClick={onToggle}
        aria-label={`Thêm ${song.title} vào playlist`}
        aria-expanded={open}
        title="Thêm vào playlist"
        className={open ? 'text-green-400' : 'text-neutral-400 hover:text-white'}
      >
        <ListPlus size={18} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 w-64 rounded-lg border border-neutral-700 bg-neutral-900 p-2 shadow-xl">
          <p className="px-2 pb-1 text-xs text-neutral-400">Thêm vào playlist</p>

          <div className="max-h-48 overflow-y-auto">
            {isLoading && <p className="px-2 py-1 text-sm text-neutral-500">Đang tải...</p>}
            {data?.data.length === 0 && (
              <p className="px-2 py-1 text-sm text-neutral-500">Bạn chưa có playlist nào.</p>
            )}
            {data?.data.map((p) => (
              <button
                key={p.id}
                onClick={() => add.mutate(p.id)}
                disabled={busy}
                className="block w-full truncate rounded px-2 py-1.5 text-left text-sm hover:bg-neutral-800 disabled:opacity-50"
              >
                {p.name} <span className="text-neutral-500">({p.songCount})</span>
              </button>
            ))}
          </div>

          <form onSubmit={onCreate} className="mt-2 flex gap-2 border-t border-neutral-800 pt-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              maxLength={100}
              placeholder="Playlist mới..."
              className="min-w-0 flex-1 rounded border border-neutral-700 bg-neutral-800 px-2 py-1 text-sm outline-none focus:border-green-500"
            />
            <button
              type="submit"
              disabled={busy || !newName.trim()}
              className="rounded bg-green-500 px-3 text-sm font-semibold text-black disabled:opacity-50"
            >
              Tạo
            </button>
          </form>
        </div>
      )}
    </div>
  );
}