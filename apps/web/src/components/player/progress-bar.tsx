'use client';

import { useState } from 'react';
import { usePlayerStore } from '@/stores/player';
import { formatDuration } from '@/lib/format';

export function ProgressBar({ fallbackDuration }: { fallbackDuration: number }) {
  const currentTime = usePlayerStore((s) => s.currentTime);
  const realDuration = usePlayerStore((s) => s.duration);
  const seek = usePlayerStore((s) => s.seek);
  // Đang kéo thanh tua: giữ giá trị tạm, chỉ tua thật khi thả tay
  const [drag, setDrag] = useState<number | null>(null);

  // Ưu tiên thời lượng thật của file; chưa tải xong thì dùng số trong database
  const duration = realDuration > 0 ? realDuration : fallbackDuration;
  const shown = Math.min(drag ?? currentTime, duration);

  function commit() {
    if (drag !== null) {
      seek(drag);
      setDrag(null);
    }
  }

  return (
    <div className="flex w-full items-center gap-2 text-xs text-neutral-400">
      <span className="w-10 text-right tabular-nums">{formatDuration(Math.floor(shown))}</span>
      <input
        type="range"
        min={0}
        max={duration}
        step={1}
        value={shown}
        disabled={!duration}
        onChange={(e) => setDrag(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
        aria-label="Tua bài hát"
        className="h-1 w-full cursor-pointer accent-green-500"
      />
      <span className="w-10 tabular-nums">{formatDuration(Math.floor(duration))}</span>
    </div>
  );
}