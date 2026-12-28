'use client';

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    // role="alert": trình đọc màn hình đọc ngay khi lỗi xuất hiện
    <div role="alert" className="rounded-lg border border-red-900/50 bg-red-500/10 p-4 text-sm">
      <p className="text-red-300">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 rounded-full border border-red-400/50 px-4 py-1 text-red-200 hover:bg-red-500/20"
        >
          Thử lại
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-dashed border-neutral-800 p-8 text-center">
      <p className="font-medium text-neutral-200">{title}</p>
      {hint && <p className="mt-1 text-sm text-neutral-500">{hint}</p>}
    </div>
  );
}

// Gộp xử lý "đang tải" và "lỗi" của useQuery để mọi trang làm giống nhau
export function QueryStatus({
  isLoading,
  error,
  onRetry,
  skeleton,
}: {
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
  skeleton: React.ReactNode;
}) {
  if (isLoading) return <>{skeleton}</>;
  if (error) return <ErrorState message={error.message} onRetry={onRetry} />;
  return null;
}