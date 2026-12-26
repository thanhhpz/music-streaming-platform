'use client';

import { Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useLikedSet, useToggleLike } from '@/hooks/use-likes';
import { useAuthStore } from '@/stores/auth';
import { toast } from '@/stores/toast';

export function LikeButton({ songId, size = 18 }: { songId: string; size?: number }) {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const { data: liked } = useLikedSet();
  const toggle = useToggleLike();
  const isLiked = !!liked?.has(songId);

  function onClick() {
    if (status === 'loading') return; // chưa biết đã đăng nhập hay chưa
    if (status === 'guest') {
      toast.info('Đăng nhập để thích bài hát');
      router.push('/login');
      return;
    }
    toggle.mutate({ songId, like: !isLiked });
  }

  return (
    <button
      onClick={onClick}
      aria-pressed={isLiked}
      aria-label={isLiked ? 'Bỏ thích' : 'Thích'}
      title={isLiked ? 'Bỏ thích' : 'Thích'}
      className={isLiked ? 'text-green-400' : 'text-neutral-400 hover:text-white'}
    >
      <Heart size={size} fill={isLiked ? 'currentColor' : 'none'} />
    </button>
  );
}