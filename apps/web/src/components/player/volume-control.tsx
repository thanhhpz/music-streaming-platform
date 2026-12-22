'use client';

import { Volume1, Volume2, VolumeX } from 'lucide-react';
import { usePlayerStore } from '@/stores/player';

export function VolumeControl() {
  const volume = usePlayerStore((s) => s.volume);
  const muted = usePlayerStore((s) => s.muted);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);

  const Icon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={toggleMute}
        aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}
        className="text-neutral-300 hover:text-white"
      >
        <Icon size={20} />
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={muted ? 0 : volume}
        onChange={(e) => setVolume(Number(e.target.value))}
        aria-label="Âm lượng"
        className="h-1 w-28 cursor-pointer accent-green-500"
      />
    </div>
  );
}