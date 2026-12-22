// Xóa các trường rỗng khỏi FormData: file rỗng (size 0) và chuỗi chỉ có khoảng trắng
export function cleanFormData(fd: FormData) {
  for (const [key, value] of Array.from(fd.entries())) {
    if (value instanceof File && value.size === 0) fd.delete(key);
    else if (typeof value === 'string' && value.trim() === '') fd.delete(key);
  }
  return fd;
}