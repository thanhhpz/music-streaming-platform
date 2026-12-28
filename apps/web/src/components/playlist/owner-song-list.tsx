'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pause, Play, X } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError, api } from '@/lib/api';
import { formatDuration } from '@/lib/format';
import { qk } from '@/lib/query-keys';
import { useAuthStore } from '@/stores/auth';
import { toast } from '@/stores/toast';
import { useSongPlayback } from '@/hooks/use-song-playback';
import { LikeButton } from '@/components/like-button';
import type { PlaylistDetail, Song } from '@/types/music';
import { CoverImage } from '../cover-image';

function Row({
  song,
  active,
  isPlaying,
  onPlay,
  onRemove,
  removing,
}: {
  song: Song;
  active: boolean;
  isPlaying: boolean;
  onPlay: () => void;
  onRemove: () => void;
  removing: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: song.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform ? { ...transform, x: 0, scaleX: 1, scaleY: 1 } : null),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 rounded-lg p-3 ${isDragging ? 'relative z-10 bg-neutral-700 shadow-lg' : 'bg-neutral-900'
        }`}
    >
      <button
        {...attributes}
        {...listeners}
        aria-label={`Kéo để đổi thứ tự bài ${song.title}`}
        className="cursor-grab touch-none text-neutral-500 hover:text-white active:cursor-grabbing"
      >
        <GripVertical size={18} />
      </button>

      <button
        onClick={onPlay}
        aria-label={active && isPlaying ? `Tạm dừng ${song.title}` : `Phát ${song.title}`}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-800 hover:bg-green-500 hover:text-black"
      >
        {active && isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
      </button>

      {song.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <CoverImage src={song.coverUrl} sizes="48px" className="h-12 w-12 shrink-0 rounded" />) : (
        <div className="h-12 w-12 shrink-0 rounded bg-neutral-800" />
      )}

      <div className="min-w-0 flex-1">
        <p className={`truncate font-semibold ${active ? 'text-green-400' : ''}`}>{song.title}</p>
        <p className="truncate text-sm text-neutral-400">
          <Link href={`/artists/${song.artist.id}`} className="hover:underline">
            {song.artist.name}
          </Link>
        </p>
      </div>

      <LikeButton songId={song.id} />
      <button
        onClick={onRemove}
        disabled={removing}
        aria-label={`Xóa ${song.title} khỏi playlist`}
        title="Xóa khỏi playlist"
        className="text-neutral-500 hover:text-red-400 disabled:opacity-40"
      >
        <X size={18} />
      </button>
      <span className="w-10 text-right text-sm text-neutral-500">{formatDuration(song.duration)}</span>
    </li>
  );
}

export function OwnerSongList({ playlist }: { playlist: PlaylistDetail }) {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id ?? 'guest');
  const detailKey = qk.playlistDetail(playlist.id, userId);
  const reorderKey = ['playlist-reorder', playlist.id] as const;

  const { currentId, isPlaying, playAt } = useSongPlayback(playlist.songs);
  const ids = useMemo(() => playlist.songs.map((s) => s.id), [playlist.songs]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Đổi thứ tự có cập nhật lạc quan
  const reorder = useMutation({
    mutationKey: reorderKey,
    mutationFn: (songIds: string[]) =>
      api(`/playlists/${playlist.id}/songs/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ songIds }),
      }),
    onMutate: async (songIds) => {
      await qc.cancelQueries({ queryKey: detailKey });
      const previous = qc.getQueryData<PlaylistDetail>(detailKey);
      qc.setQueryData<PlaylistDetail>(detailKey, (old) => {
        if (!old) return old;
        const byId = new Map(old.songs.map((s) => [s.id, s]));
        return {
          ...old,
          songs: songIds.map((id) => byId.get(id)).filter((s): s is Song => !!s),
        };
      });
      return { previous };
    },
    onError: (err, _ids, ctx) => {
      if (ctx?.previous) qc.setQueryData(detailKey, ctx.previous);
      // 409: danh sách đã đổi ở nơi khác (tab khác); onSettled sẽ tải lại bản mới nhất
      toast.error(
        err instanceof ApiError && err.status === 409
          ? 'Playlist đã thay đổi ở nơi khác, đã tải lại'
          : err.message,
      );
    },
    onSettled: () => {
      // Chỉ tải lại khi lần đổi thứ tự CUỐI CÙNG kết thúc, tránh bản giữa chừng ghi đè
      if (qc.isMutating({ mutationKey: reorderKey }) === 1) {
        qc.invalidateQueries({ queryKey: ['playlists'] });
      }
    },
  });

  const remove = useMutation({
    mutationFn: (songId: string) =>
      api(`/playlists/${playlist.id}/songs/${songId}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['playlists'] }),
    onError: (err) => toast.error(err.message),
  });

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    reorder.mutate(arrayMove(ids, from, to));
  }

  return (
    <DndContext id="playlist-dnd" sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className="space-y-2">
          {playlist.songs.map((song, index) => (
            <Row
              key={song.id}
              song={song}
              active={currentId === song.id}
              isPlaying={isPlaying}
              onPlay={() => playAt(index)}
              onRemove={() => remove.mutate(song.id)}
              removing={remove.isPending && remove.variables === song.id}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}