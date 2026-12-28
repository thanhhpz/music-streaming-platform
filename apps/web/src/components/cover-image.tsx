'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Music, User } from 'lucide-react';
import { cloudinaryLoader } from '@/lib/cloudinary-loader';

interface CoverImageProps {
  src: string | null | undefined;
  sizes: string; // kích thước hiển thị THẬT của ảnh, để trình duyệt chọn đúng file trong srcset
  className?: string; // phải cho biết kích thước và hình dạng (vd: "h-12 w-12 rounded")
  alt?: string; // mặc định rỗng vì ảnh bìa chỉ là trang trí (tên bài đã có ngay bên cạnh)
  fallback?: 'music' | 'user';
}

export function CoverImage({ src, sizes, className = '', alt = '', fallback = 'music' }: CoverImageProps) {
  // Nhớ URL bị lỗi (không chỉ true/false): đổi sang ảnh khác thì được thử lại
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const broken = !src || failedSrc === src;
  const Icon = fallback === 'user' ? User : Music;

  return (
    // relative: bắt buộc để Image dùng `fill`; overflow-hidden: để bo góc cắt cả ảnh
    <div className={`relative overflow-hidden bg-neutral-800 ${className}`}>
      {broken ? (
        <div className="flex h-full w-full items-center justify-center text-neutral-600" aria-hidden="true">
          <Icon className="h-1/2 w-1/2" />
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          loader={cloudinaryLoader}
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      )}
    </div>
  );
}