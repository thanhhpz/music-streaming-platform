'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/admin/songs', label: 'Bài hát' },
  { href: '/admin/artists', label: 'Nghệ sĩ' },
  { href: '/admin/albums', label: 'Album' },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex shrink-0 gap-1 overflow-x-auto md:block md:w-40 md:space-y-1">
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          className={`block whitespace-nowrap rounded px-3 py-2 text-sm ${
            pathname.startsWith(it.href)
              ? 'bg-neutral-800 font-semibold text-green-400'
              : 'text-neutral-300 hover:bg-neutral-900'
          }`}
        >
          {it.label}
        </Link>
      ))}
    </nav>
  );
}