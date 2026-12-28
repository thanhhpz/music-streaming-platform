import type { ImageLoaderProps } from 'next/image';

const CLOUDINARY_PREFIX = 'https://res.cloudinary.com/';

// Next.js gọi hàm này với mỗi kích thước trong srcset để lấy URL ảnh tương ứng.
export function cloudinaryLoader({ src, width }: ImageLoaderProps): string {
  // Chỉ biến đổi ảnh Cloudinary; URL khác trả nguyên (loader tự chịu trách nhiệm về an toàn)
  if (!src.startsWith(CLOUDINARY_PREFIX) || !src.includes('/image/upload/')) return src;
  // c_limit: chỉ thu nhỏ, không phóng to | f_auto: WebP/AVIF nếu trình duyệt hỗ trợ | q_auto: chất lượng tự động
  return src.replace('/image/upload/', `/image/upload/c_limit,w_${width},f_auto,q_auto/`);
}