'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/dompet', label: 'Dompet' },
  { href: '/tabungan', label: 'Tabungan' },
  { href: '/dana-darurat', label: 'Darurat' },
];

export function AllocationTabs() {
  const pathname = usePathname();

  return (
    <div
      role="tablist"
      aria-label="Navigasi Dompet dan Alokasi"
      className="grid grid-cols-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container p-1 max-w-md w-full"
    >
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            role="tab"
            aria-selected={active}
            className={`py-2 px-2 rounded-full text-xs font-medium text-center transition-colors whitespace-nowrap ${
              active
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-semibold shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
