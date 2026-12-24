import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-neutral-950 p-8 text-white">
        <h1 className="text-2xl font-bold">khong tim thay trang</h1>
        <p className="text-neutral-400">noi dung ban tim khong ton tai hoac da bi xoa</p>
        <Link href="/" className="rounded-full bg-green-500 px-6 py-2 font-semibold text-black hover:bg-green-400">
        ve trang chu
        </Link>
    </main>
  );
}