import { Song } from "@/types/music";
import { persist } from 'zustand/middleware';
import { create } from 'zustand';
import { arrayMove } from "@dnd-kit/sortable";

export type RepeatMode = 'off' | 'all' | 'one';

const range = (n: number) => Array.from({length: n}, (_,i) => i);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

//xao tron Fisher-Yates; bai 'first' se luon la bai dng dau
function shuffledOrder(n: number, first: number){
    const rest = range(n).filter((i) => i !== first);
    for (let i = rest.length-1; i>0; i--){
        const j = Math.floor(Math.random() * (i+1));
        [rest[i], rest[j]] = [rest[j], rest[i]];
    }

    return [first, ...rest];
}

// bang sao cua bang moi phan tu o 'from' duoc chuyen toi vi tri 'to'
function arrayMode<T>(arr: T[], from: number, to: number) : T[]{
  const copy = arr.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

// sau khi chuyen phan tu tu 'from' sang 'to', phan tu dang o chi so 'p' dich den dau?
function shiftIndex(p: number, from: number, to: number){
  if (p === from) return to;
  if (from < p && to >= p) return p-1;
  if (from > p && to <= p) return p+1;
  return p;
}
interface PlayerState {
    // Hang doi
    queue: Song[]; // thu tu goc, ko doi
    order: number[]; // thu tu phat (chi so vao queue)
    pos: number; // vi tri hien tai trong order
    //trang thai phat
    isPlaying: boolean; //'y dinh' phat
    currentTime: number;
    duration: number; // thoi luong that cua file (0 = chua biet)
    seekTarget: number | null; // yeu cau tua, Player se thuc hien roi xoa
    // TUy chon nguoi dung ( duoc luu lai )
    shuffle: boolean;
    repeat: RepeatMode;
    volume: number;
    muted: boolean;

    playQueue: (songs: Song[], startIndex?: number) => void;
    play: () => void;
    pause: () => void;
    togglePlay: () => void;
    next: () => void;
    prev: () => void;
    seek: (t: number) => void;
    seekBy: (delta: number) => void;
    toggleShuffle: () => void;
    cycleRepeat: () => void;
    setVolume: (v: number) => void;
    toggleMute: () => void;
    //Quan ly hang doi (cac vi tri tinh theo THU TU PHAT)
    playAt: (playIndex: number) => void;
    moveInQueue: (from: number, to: number) => void;
    removeFromQueue: (playIndex: number) => void;
    addToQueue: (song: Song, where: 'next' | 'end') => void;
    // Player (động cơ) báo về store
    setTime: (t: number) => void;
    setDuration: (d: number) => void;
    clearSeek: () => void;
}


// tinh trang thai khi chuyen bai ke tiep ( dung cho ca nut Next va ca het bai)
function computeNext(s: PlayerState): Partial<PlayerState>{
    const n = s.queue.length;
    
    if(s.pos < n-1){
        return {
            pos: s.pos+1,
            isPlaying: true,
            currentTime: 0,
            duration: 0
        };
    }

    // dang o bai cuoi
    if(s.repeat === 'off'){
        return{
            isPlaying: false,
            currentTime: 0,
            seekTarget: 0
        };
    }

    //repeat all : quay ve dau; neu dang shuffle thi xao lai
    // tranh bai dau vong moi trung voi bai vua phat
    let order = s.order;
    if(s.shuffle){
        const cur = s.order[s.pos];
        let first = Math.floor(Math.random() * n);
        if(n>1 && first===cur) first = (first+1)%n;
        order = shuffledOrder(n, first);
    }
    const sameSong = s.queue[order[0]].id === s.queue[s.order[s.pos]].id;
    return {
        order,
        pos: 0,
        isPlaying: true,
        currentTime: 0,
        duration: sameSong ? s.duration : 0,
        seekTarget: sameSong ? 0 : null, // cùng bài thì phải tua về đầu thủ công
    };
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      queue: [],
      order: [],
      pos: 0,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      seekTarget: null,
      shuffle: false,
      repeat: 'off',
      volume: 1,
      muted: false,

      playQueue: (songs, startIndex = 0) => {
        if (songs.length === 0) return;
        const { shuffle } = get();
        set({
          queue: songs,
          order: shuffle ? shuffledOrder(songs.length, startIndex) : range(songs.length),
          pos: shuffle ? 0 : startIndex,
          isPlaying: true,
          currentTime: 0,
          duration: 0,
          seekTarget: null,
        });
      },

      play: () => {
        if (get().queue.length) set({ isPlaying: true });
      },
      pause: () => set({ isPlaying: false }),
      togglePlay: () => {
        const s = get();
        if (s.queue.length) set({ isPlaying: !s.isPlaying });
      },

      next: () => {
        if (get().queue.length) set(computeNext(get()));
      },

      prev: () => {
        const { queue, pos, currentTime } = get();
        if (!queue.length) return;
        // Da nghe qua 3s hoac dang o bai dau: tua ve dau bai hien tai
        if (currentTime > 3 || pos === 0) {
          set({ seekTarget: 0, currentTime: 0 });
          return;
        }
        set({ pos: pos - 1, isPlaying: true, currentTime: 0, duration: 0 });
      },

      seek: (t) => set({ seekTarget: t, currentTime: t }),

      //Tua tuong doi (phim tat, Media Session) luon keo trong [0, duration]
      seekBy: (delta) => {
        const {queue, currentTime, duration} = get();
        if (!queue.length) return;
        const t = clamp(currentTime + delta, 0, duration > 0 ? duration: Infinity);
        set({seekTarget: t, currentTime: t});
      },

      toggleShuffle: () => {
        const s = get();
        const n = s.queue.length;
        const cur = s.order[s.pos] ?? 0;
        if (!s.shuffle) {
          set({ shuffle: true, order: n ? shuffledOrder(n, cur) : [], pos: 0 });
        } else {
          set({ shuffle: false, order: range(n), pos: cur });
        }
      },

      cycleRepeat: () => {
        const next: Record<RepeatMode, RepeatMode> = { off: 'all', all: 'one', one: 'off' };
        set({ repeat: next[get().repeat] });
      },

      setVolume: (v) => {
        const volume = clamp(v, 0, 1);
        set({ volume, muted: volume === 0 });
      },
      toggleMute: () => set({ muted: !get().muted }),

      // Bam vao mot bai trong hang doi
      playAt: (playIndex) => {
        const s = get();
        if (playIndex < 0 || playIndex >= s.order.length) return;
        if (playIndex == s.pos){
          set({isPlaying:  ! s.isPlaying}); // bai dang phat: bam de dung/phat tiep
          return;
        }
         set({pos: playIndex, isPlaying: true, currentTime: 0, duration: 0, seekTarget: null});
      },

      //Keo tha: doi cho thu tu phat, bai dan phat khong bi gian doan
      moveInQueue: (from, to) => {
        const s = get();
        const n = s.queue.length;
        if (from === to || from < 0 || to < 0 || from >= n || to >= n) return;
        const pos = shiftIndex(s.pos, from, to);
        if (s.shuffle) {
          // Đang xáo: chỉ đổi thứ tự phát, giữ nguyên danh sách gốc
          set({ order: arrayMove(s.order, from, to), pos });
        } else {
          // Không xáo: order luôn là [0..n-1] nên đổi thẳng danh sách gốc
          set({ queue: arrayMove(s.queue, from, to), order: range(n), pos });
        }
      },

      // removeFromQueue. 
      // vd queue = [A,B,C,D] 
      // ko xao (order = [0,1,2,3]), 
      // xoa phan tu o vi tri 1 (B, qIdx = 1): queue = [A,C,D]; 
      // order sau khi bo vi tri 1 là [0,2,3], 
      // don cac so > 1 thi thanh [0,1,2] van dong nhat khi don lai
      // Khi dang xao cung cong thuc do cho ket qua dung voi moi hoan vi cua no
      removeFromQueue: (playIndex) => {
        const s = get();
        if (playIndex === s.pos) return; // không cho xóa bài đang phát
        if (playIndex < 0 || playIndex >= s.order.length) return;
        const qIdx = s.order[playIndex]; // chỉ số của bài đó trong queue
        const queue = s.queue.filter((_, i) => i !== qIdx);
        // Bỏ vị trí đó khỏi order, rồi dồn lại các chỉ số lớn hơn qIdx
        const order = s.order
          .filter((_, i) => i !== playIndex)
          .map((v) => (v > qIdx ? v - 1 : v));
        set({ queue, order, pos: playIndex < s.pos ? s.pos - 1 : s.pos });
      },

      addToQueue: (song, where) => {
        const s = get();
        if (s.queue.length === 0) {
          get().playQueue([song], 0); // chưa có gì đang phát: phát luôn
          return;
        }
        if (s.queue.some((q) => q.id === song.id)) return; // không trùng bài
        const n = s.queue.length;
        const insertAt = where === 'next' ? s.pos + 1 : n; // vị trí trong thứ tự phát
        if (s.shuffle) {
          set({
            queue: [...s.queue, song],
            order: [...s.order.slice(0, insertAt), n, ...s.order.slice(insertAt)],
          });
        } else {
          set({
            queue: [...s.queue.slice(0, insertAt), song, ...s.queue.slice(insertAt)],
            order: range(n + 1),
          });
        }
      },

      setTime: (t) => set({ currentTime: t }),
      setDuration: (d) => set({ duration: d }),
      clearSeek: () => set({ seekTarget: null }),
    }),
    {
      name: 'music-player', // khóa trong localStorage
      // Chỉ lưu tùy chọn của người dùng
      partialize: (s) => ({
        volume: s.volume,
        muted: s.muted,
        shuffle: s.shuffle,
        repeat: s.repeat,
      }),
    },
  ),
);

// Bài đang phát (null nếu chưa có)
export const selectCurrentSong = (s: PlayerState): Song | null =>
  s.queue[s.order[s.pos]] ?? null;