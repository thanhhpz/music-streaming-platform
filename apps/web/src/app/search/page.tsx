import { Suspense } from 'react';
import { SearchView } from '@/components/search/search-view';

export default function SearchPage() {
  return (
    <main className="min-h-screen bg-neutral-950 p-8">
      <div className="mx-auto max-w-4xl">
        {/* useSearchParams() trong SearchView bắt buộc phải nằm trong Suspense */}
        <Suspense fallback={<p className="text-neutral-500">Đang tải...</p>}>
          <SearchView />
        </Suspense>
      </div>
    </main>
  );
}