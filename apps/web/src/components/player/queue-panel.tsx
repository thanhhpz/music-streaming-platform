'use client';

import { useEffect, useMemo } from 'react';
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
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Repeat, Repeat1, Shuffle, X } from 'lucide-react';
import { usePlayerStore } from '@/stores/player';
import type { Song } from '@/types/music';

function QueueItem({
  song,
  index,
  isCurrent,
  isPlaying,
}: {
  song: Song;
  index: number;
  isCurrent: boolean;
  isPlaying: boolean;
}) {
  const playAt = usePlayerStore((s) => s.playAt);
  const removeFromQueue = usePlayerStore((s) => s.removeFromQueue);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: song.id });

  const style = {
    // Chỉ cho di chuyển theo chiều dọc
    transform: CSS.Transform.toString(
      transform ? { ...transform, x: 0, scaleX: 1, scaleY: 1 } : null,
    ),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 rounded px-2 py-2 ${isDragging ? 'relative z-10 bg-neutral-700 shadow-lg' : 'hover:bg-neutral-800'
        }`}
    >
      {/* Tay nắm: chỉ phần này kích hoạt kéo, touch-none để kéo được trên màn hình cảm ứng */}
      <button
        {...attributes}
        {...listeners}
        aria-label={`Kéo để đổi thứ tự bài ${song.title}`}
        className="cursor-grab touch-none text-neutral-500 hover:text-white active:cursor-grabbing"
      >
        <GripVertical size={18} />
      </button>

      <button onClick={() => playAt(index)} className="min-w-0 flex-1 text-left">
        <p className={`truncate text-sm font-medium ${isCurrent ? 'text-green-400' : ''}`}>
          {song.title}
        </p>
        <p className="truncate text-xs text-neutral-400">
          {isCurrent ? (isPlaying ? 'Đang phát · ' : 'Đang dừng · ') : ''}
          {song.artist.name}
        </p>
      </button>

      {isCurrent ? (
        <span className="w-4.5" /> // giữ chỗ cho thẳng hàng; không cho xóa bài đang phát
      ) : (
        <button
          onClick={() => removeFromQueue(index)}
          aria-label={`Xóa ${song.title} khỏi hàng đợi`}
          className="text-neutral-500 hover:text-red-400"
        >
          <X size={18} />
        </button>
      )}
    </li>
  );
}

export function QueuePanel({ onClose }: { onClose: () => void }) {
  // Chọn riêng từng phần (mỗi phần giữ nguyên tham chiếu khi không đổi),
  // rồi tính danh sách theo thứ tự phát bằng useMemo.
  const queue = usePlayerStore((s) => s.queue);
  const order = usePlayerStore((s) => s.order);
  const pos = usePlayerStore((s) => s.pos);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const moveInQueue = usePlayerStore((s) => s.moveInQueue);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);

  const items = useMemo(() => order.map((i) => queue[i]), [order, queue]);
  const ids = useMemo(() => items.map((s) => s.id), [items]);

  const sensors = useSensors(
    // Phải kéo quá 6px mới tính là kéo (tránh nhầm với click)
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    moveInQueue(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="absolute bottom-full right-2 mb-2 w-96 max-w-[calc(100vw-1rem)] rounded-xl border border-neutral-800 bg-neutral-900 p-3 shadow-2xl md:right-4">
      {/* <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Hàng đợi · {items.length} bài</h2>
        <button onClick={onClose} aria-label="Đóng hàng đợi" className="text-neutral-400 hover:text-white">
          <X size={18} />
        </button>
      </div> */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Hàng đợi · {items.length} bài</h2>
        <div className="flex items-center gap-3">
          {/* Trên điện thoại nút xáo trộn/lặp không có ở thanh player nên đặt ở đây */}
          <button
            onClick={toggleShuffle}
            aria-label="Xáo trộn"
            aria-pressed={shuffle}
            className={`md:hidden ${shuffle ? 'text-green-400' : 'text-neutral-400'}`}
          >
            <Shuffle size={18} />
          </button>
          <button
            onClick={cycleRepeat}
            aria-label="Lặp lại"
            className={`md:hidden ${repeat !== 'off' ? 'text-green-400' : 'text-neutral-400'}`}
          >
            {repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
          </button>
          <button onClick={onClose} aria-label="Đóng hàng đợi" className="text-neutral-400 hover:text-white">
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="max-h-[50vh] overflow-y-auto">
        <DndContext
          id="queue-dnd"
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={onDragEnd}
        >
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            <ul>
              {items.map((song, index) => (
                <QueueItem
                  key={song.id}
                  song={song}
                  index={index}
                  isCurrent={index === pos}
                  isPlaying={isPlaying}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}