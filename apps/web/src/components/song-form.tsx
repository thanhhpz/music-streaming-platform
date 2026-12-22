'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Album, Artist, Genre, Paginated, Song } from '@/types/music';

const MAX_AUDIO = 20 * 1024 * 1024;
const MAX_IMAGE = 5 * 1024 * 1024;

const inputCls =
  'w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 outline-none focus:border-green-500';

export function SongForm({ song }: { song?: Song }) {
  const router = useRouter();
  const qc = useQueryClient();
  const isEdit = !!song;

  const [title, setTitle] = useState(song?.title ?? '');
  const [artistId, setArtistId] = useState(song?.artist.id ?? '');
  const [albumId, setAlbumId] = useState(song?.album?.id ?? '');
  const [lyrics, setLyrics] = useState(song?.lyrics ?? '');
  const [genreIds, setGenreIds] = useState<string[]>(
    song?.genres.map((g) => g.id) ?? [],
  );
  const [audio, setAudio] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [localError, setLocalError] = useState('');

  // Dữ liệu cho các ô chọn. Lưu ý: API giới hạn tối đa 50 mỗi trang.
  const { data: artists } = useQuery({
    queryKey: ['artists', 'all'],
    queryFn: () => api<Paginated<Artist>>('/artists?limit=50'),
  });
  const { data: albums } = useQuery({
    queryKey: ['albums', 'all'],
    queryFn: () => api<Paginated<Album>>('/albums?limit=50'),
  });
  const { data: genres } = useQuery({
    queryKey: ['genres'],
    queryFn: () => api<Genre[]>('/genres'),
  });

  // Chỉ hiện album của nghệ sĩ đang chọn
  const artistAlbums = albums?.data.filter((a) => a.artistId === artistId) ?? [];

  const save = useMutation({
    mutationFn: (fd: FormData) =>
      isEdit
        ? api<Song>(`/songs/${song!.id}`, { method: 'PATCH', body: fd })
        : api<Song>('/songs', { method: 'POST', body: fd }),
    onSuccess: () => {
      // Làm mới mọi dữ liệu có key bắt đầu bằng 'admin' rồi về danh sách
      qc.invalidateQueries({ queryKey: ['admin'] });
      router.push('/admin/songs');
    },
  });

  function toggleGenre(id: string) {
    setGenreIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLocalError('');

    // Kiểm tra phía client chỉ để báo lỗi sớm cho tiện; backend mới là nơi quyết định
    if (!isEdit && !audio) return setLocalError('Hãy chọn file audio');
    if (audio && audio.size > MAX_AUDIO) return setLocalError('Audio tối đa 20MB');
    if (cover && cover.size > MAX_IMAGE) return setLocalError('Ảnh tối đa 5MB');

    const fd = new FormData();
    fd.append('title', title);
    fd.append('artistId', artistId);
    fd.append('albumId', albumId); // chuỗi rỗng = không thuộc album nào
    fd.append('lyrics', lyrics);
    // Không chọn thể loại nào: gửi chuỗi rỗng để backend hiểu là "xóa hết"
    if (genreIds.length === 0) fd.append('genreIds', '');
    else genreIds.forEach((id) => fd.append('genreIds', id));
    // File để CUỐI CÙNG (thói quen tốt: các trường chữ đến trước file)
    if (audio) fd.append('audio', audio);
    if (cover) fd.append('cover', cover);

    save.mutate(fd);
  }

  const error = localError || save.error?.message;

  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-4">
      {error && (
        <p className="rounded bg-red-500/10 p-2 text-sm text-red-400">{error}</p>
      )}

      <div>
        <label className="mb-1 block text-sm text-neutral-400">Tên bài hát</label>
        <input
          required
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputCls}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm text-neutral-400">Nghệ sĩ</label>
        <select
          required
          value={artistId}
          onChange={(e) => {
            setArtistId(e.target.value);
            setAlbumId(''); // đổi nghệ sĩ thì album cũ không còn hợp lệ
          }}
          className={inputCls}
        >
          <option value="">-- Chọn nghệ sĩ --</option>
          {artists?.data.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm text-neutral-400">Album (tùy chọn)</label>
        <select
          value={albumId}
          onChange={(e) => setAlbumId(e.target.value)}
          disabled={!artistId}
          className={inputCls}
        >
          <option value="">-- Không thuộc album nào --</option>
          {artistAlbums.map((a) => (
            <option key={a.id} value={a.id}>
              {a.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="mb-1 text-sm text-neutral-400">Thể loại</p>
        <div className="flex flex-wrap gap-3">
          {genres?.map((g) => (
            <label key={g.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={genreIds.includes(g.id)}
                onChange={() => toggleGenre(g.id)}
              />
              {g.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm text-neutral-400">
          File audio {isEdit ? '(để trống nếu không đổi)' : '(mp3, m4a, ogg, wav; tối đa 20MB)'}
        </label>
        <input
          type="file"
          accept="audio/*"
          onChange={(e) => setAudio(e.target.files?.[0] ?? null)}
          className="block w-full text-sm"
        />
        {isEdit && song && (
          <audio controls preload="none" src={song.audioUrl} className="mt-2 w-full" />
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm text-neutral-400">
          Ảnh bìa {isEdit ? '(để trống nếu không đổi)' : '(tùy chọn; png, jpg, webp; tối đa 5MB)'}
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setCover(e.target.files?.[0] ?? null)}
          className="block w-full text-sm"
        />
        {isEdit && song?.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={song.coverUrl} alt="" className="mt-2 h-24 w-24 rounded object-cover" />
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm text-neutral-400">Lời bài hát (tùy chọn)</label>
        <textarea
          rows={5}
          value={lyrics}
          onChange={(e) => setLyrics(e.target.value)}
          className={inputCls}
        />
      </div>

      <button
        type="submit"
        disabled={save.isPending}
        className="rounded-full bg-green-500 px-6 py-2 font-semibold text-black hover:bg-green-400 disabled:opacity-50"
      >
        {save.isPending
          ? 'Đang tải lên...'
          : isEdit
            ? 'Lưu thay đổi'
            : 'Thêm bài hát'}
      </button>
    </form>
  );
}