import { AdminNav } from '@/components/admin-nav';
import { RequireAdmin } from '@/components/require-admin';
export const instant = false;
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAdmin>
      <div className="min-h-[calc(100vh-57px)] bg-neutral-950 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 p-4 md:flex-row md:gap-8 md:p-8">          <AdminNav />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </RequireAdmin>
  );
}