// Khung nội dung chung: lề nhỏ trên điện thoại, rộng hơn từ 640px; id="main" cho liên kết "bỏ qua tới nội dung"
export function PageShell({
  children,
  width = 'max-w-3xl',
}: {
  children: React.ReactNode;
  width?: string;
}) {
  return (
    <main id="main" className="px-4 py-6 text-white sm:p-8">
      <div className={`mx-auto ${width}`}>{children}</div>
    </main>
  );
}