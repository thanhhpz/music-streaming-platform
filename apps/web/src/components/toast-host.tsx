'use client';

import { useToastStore } from '@/stores/toast';

export function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-28 z-[60] flex flex-col items-center gap-2 px-4"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 rounded-lg px-4 py-2 text-sm shadow-lg ${
            t.kind === 'error' ? 'bg-red-600 text-white' : 'bg-neutral-100 text-black'
          }`}
        >
          <span>{t.message}</span>
          <button onClick={() => dismiss(t.id)} aria-label="Đóng thông báo" className="font-bold">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}