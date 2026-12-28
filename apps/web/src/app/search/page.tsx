import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SearchView } from '@/components/search/search-view';
import { PageShell } from '@/components/ui/page-shell';

export const metadata: Metadata = { title: 'Tìm kiếm' };

export default function SearchPage() {
  return (
    <PageShell width="max-w-4xl">
      <Suspense fallback={<p className="text-neutral-500">Đang tải...</p>}>
        <SearchView />
      </Suspense>
    </PageShell>
  );
}