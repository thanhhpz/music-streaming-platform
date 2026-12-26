export function Pagination({
  page,
  total,
  limit,
  onChange,
}: {
  page: number;
  total: number;
  limit: number;
  onChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  if (totalPages <= 1) return null;

  return (
    <div className="mt-4 flex items-center gap-3 text-sm">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="rounded border border-neutral-700 px-3 py-1 disabled:opacity-40"
      >
        Trước
      </button>
      <span className="text-neutral-400">
        Trang {page} / {totalPages}
      </span>
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="rounded border border-neutral-700 px-3 py-1 disabled:opacity-40"
      >
        Sau
      </button>
    </div>
  );
}