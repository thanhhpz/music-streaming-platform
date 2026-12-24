import { useEffect } from 'react';
import { usePlayerStore } from '@/stores/player';

// Đang gõ chữ thì không bắt phím tắt
function isTextEntry(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

function isButtonLike(target: EventTarget | null) {
  return target instanceof HTMLElement && !!target.closest('button, a, [role="button"]');
}

export function useKeyboardShortcuts() {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing) return; // đã có nơi khác xử lý (vd: dnd-kit)
      if (e.ctrlKey || e.metaKey || e.altKey) return; // phím tắt của trình duyệt
      if (isTextEntry(e.target)) return;

      const p = usePlayerStore.getState();
      if (!p.queue.length) return;

      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

      // Nhóm cho phép giữ phím để lặp lại
      switch (key) {
        case 'ArrowRight':
          e.preventDefault();
          p.seekBy(5);
          return;
        case 'ArrowLeft':
          e.preventDefault();
          p.seekBy(-5);
          return;
        case 'ArrowUp':
          if (!e.shiftKey) return; // không có Shift thì để trang cuộn bình thường
          e.preventDefault();
          p.setVolume(p.volume + 0.05);
          return;
        case 'ArrowDown':
          if (!e.shiftKey) return;
          e.preventDefault();
          p.setVolume(p.volume - 0.05);
          return;
      }

      // Nhóm chỉ chạy một lần mỗi lần bấm
      if (e.repeat) return;
      switch (key) {
        case ' ':
          if (isButtonLike(e.target)) return; // nút tự xử lý phím cách
          e.preventDefault(); // chặn trang cuộn xuống
          p.togglePlay();
          break;
        case 'j':
          p.seekBy(-10);
          break;
        case 'l':
          p.seekBy(10);
          break;
        case 'n':
          p.next();
          break;
        case 'p':
          p.prev();
          break;
        case 'm':
          p.toggleMute();
          break;
        case 's':
          p.toggleShuffle();
          break;
        case 'r':
          p.cycleRepeat();
          break;
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}


// Bảng phím tắt: 
// Space phát/dừng; 
// ← → lùi/tiến 5 giây; 
// J L lùi/tiến 10 giây; 
// N bài sau; 
// P bài trước; 
// M tắt tiếng; 
// S shuffle; 
// R repeat; 
// Shift+↑/↓ âm lượng.