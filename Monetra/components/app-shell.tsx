'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Home,
  ReceiptText,
  PieChart,
  Wallet,
  Plus,
  Shield,
  Target,
  Settings,
  Tags,
  Lock,
} from 'lucide-react';
import { useFinance } from '@/components/finance-provider';
import { getInitials } from '@/lib/format';
import { PinLockView } from '@/components/pin-lock-view';

const PRIMARY_NAV = [
  { href: '/', label: 'Beranda', icon: Home },
  { href: '/transaksi', label: 'Transaksi', icon: ReceiptText },
  { href: '/statistik', label: 'Statistik', icon: PieChart },
  { href: '/dompet', label: 'Dompet', icon: Wallet },
];

const ALLOCATION_NAV = [
  { href: '/tabungan', label: 'Tabungan', icon: Target },
  { href: '/dana-darurat', label: 'Dana Darurat', icon: Shield },
];

const SETTINGS_NAV = [
  { href: '/pengaturan/kategori', label: 'Kategori', icon: Tags },
  { href: '/pengaturan', label: 'Pengaturan', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, isLocked, lockApp, toast } = useFinance();

  const isLockRoute = pathname === '/kunci';
  const isEntryRoute = pathname.startsWith('/catat');
  const isSettingsSubRoute =
    pathname === '/pengaturan' || pathname === '/pengaturan/kategori';

  const showMobileBottomNav = !isLockRoute && !isEntryRoute && !isSettingsSubRoute;

  const isWalletSectionActive =
    pathname === '/dompet' ||
    pathname === '/tabungan' ||
    pathname === '/dana-darurat';

  if (isLocked && !isLockRoute) {
    return <PinLockView mode="overlay" />;
  }

  if (isLockRoute) {
    return (
      <div className="min-h-screen bg-light-background dark:bg-dark-background">
        {children}
        <ToastBanner toast={toast} isBottomNavVisible={false} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant px-4 py-6 justify-between">
        <div className="flex flex-col gap-6 min-h-0 overflow-y-auto no-scrollbar">
          {/* Brand Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-3 px-2 rounded-xl focus-visible:outline-none"
          >
            <img
              src="/images/monetra-logo.jpg"
              alt="Logo MONETRA"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-xl object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0 bg-white"
            />
            <span className="text-lg font-bold tracking-tight text-light-primary dark:text-dark-on-surface whitespace-nowrap">
              MONETRA
            </span>
          </Link>

          {/* Primary Action CTA */}
          <Link
            href="/catat/pengeluaran"
            className="flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" strokeWidth={2.4} />
            <span>Catat Transaksi</span>
          </Link>

          {/* Main Navigation */}
          <nav aria-label="Menu Utama" className="flex flex-col gap-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-semibold'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px] shrink-0" strokeWidth={active ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Alokasi Section */}
          <div className="flex flex-col gap-1">
            <span className="px-3 pb-1 text-xs font-medium text-light-on-surface-variant/80 dark:text-dark-on-surface-variant/80">
              Alokasi Dana
            </span>
            {ALLOCATION_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-semibold'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px] shrink-0" strokeWidth={active ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Preferences Section */}
          <div className="flex flex-col gap-1">
            <span className="px-3 pb-1 text-xs font-medium text-light-on-surface-variant/80 dark:text-dark-on-surface-variant/80">
              Preferensi
            </span>
            {SETTINGS_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-semibold'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px] shrink-0" strokeWidth={active ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={lockApp}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap text-left"
            >
              <Lock className="w-[19px] h-[19px] shrink-0" strokeWidth={1.8} />
              <span>Kunci Aplikasi</span>
            </button>
          </div>
        </div>

        {/* Sidebar Profile Footer */}
        <Link
          href="/pengaturan"
          className="flex items-center gap-3 p-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors mt-4"
        >
          <div className="w-9 h-9 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
            {state.profile.photoDataUrl ? (
              <img
                src={state.profile.photoDataUrl}
                alt={state.profile.name}
                className="w-full h-full object-cover"
              />
            ) : (
              getInitials(state.profile.name)
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
              {state.profile.name}
            </span>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              IDR (Rp)
            </span>
          </div>
        </Link>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 min-w-0 flex flex-col ${
          showMobileBottomNav ? 'pb-24 lg:pb-10' : 'pb-6 lg:pb-10'
        }`}
      >
        <div
          className={`w-full mx-auto flex-1 flex flex-col ${
            isEntryRoute
              ? 'max-w-[520px] lg:py-8 lg:px-6'
              : 'max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-4 lg:pt-8'
          }`}
        >
          {children}
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (Exact 5-Slot Stitch Parity) */}
      {showMobileBottomNav && (
        <nav
          aria-label="Navigasi Utama"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant px-2 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className="grid grid-cols-5 items-center max-w-[460px] mx-auto">
            <Link
              href="/"
              aria-current={pathname === '/' ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] transition-colors ${
                pathname === '/'
                  ? 'text-light-primary dark:text-dark-primary font-semibold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <Home className="w-[21px] h-[21px]" strokeWidth={pathname === '/' ? 2.4 : 1.8} />
              <span className="text-[11px] leading-tight whitespace-nowrap">Beranda</span>
            </Link>

            <Link
              href="/transaksi"
              aria-current={pathname === '/transaksi' ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] transition-colors ${
                pathname === '/transaksi'
                  ? 'text-light-primary dark:text-dark-primary font-semibold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <ReceiptText
                className="w-[21px] h-[21px]"
                strokeWidth={pathname === '/transaksi' ? 2.4 : 1.8}
              />
              <span className="text-[11px] leading-tight whitespace-nowrap">Transaksi</span>
            </Link>

            <div className="flex items-center justify-center -mt-5">
              <Link
                href="/catat/pengeluaran"
                aria-label="Tambah transaksi baru"
                className="w-13 h-13 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shadow-md active:scale-95 transition-transform"
              >
                <Plus className="w-7 h-7" strokeWidth={2.2} />
              </Link>
            </div>

            <Link
              href="/statistik"
              aria-current={pathname === '/statistik' ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] transition-colors ${
                pathname === '/statistik'
                  ? 'text-light-primary dark:text-dark-primary font-semibold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <PieChart
                className="w-[21px] h-[21px]"
                strokeWidth={pathname === '/statistik' ? 2.4 : 1.8}
              />
              <span className="text-[11px] leading-tight whitespace-nowrap">Statistik</span>
            </Link>

            <Link
              href="/dompet"
              aria-current={isWalletSectionActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] transition-colors ${
                isWalletSectionActive
                  ? 'text-light-primary dark:text-dark-primary font-semibold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <Wallet
                className="w-[21px] h-[21px]"
                strokeWidth={isWalletSectionActive ? 2.4 : 1.8}
              />
              <span className="text-[11px] leading-tight whitespace-nowrap">Dompet</span>
            </Link>
          </div>
        </nav>
      )}

      <ToastBanner toast={toast} isBottomNavVisible={showMobileBottomNav} />
    </div>
  );
}

function ToastBanner({
  toast,
  isBottomNavVisible,
}: {
  toast: { text: string; tone?: 'default' | 'income' | 'expense' | 'transfer' } | null;
  isBottomNavVisible: boolean;
}) {
  const toneClass =
    toast?.tone === 'income'
      ? 'bg-light-income dark:bg-dark-income text-light-on-income dark:text-dark-on-income'
      : toast?.tone === 'expense'
      ? 'bg-light-expense dark:bg-dark-expense text-light-on-expense dark:text-dark-on-expense'
      : toast?.tone === 'transfer'
      ? 'bg-light-transfer dark:bg-dark-transfer text-light-on-transfer dark:text-dark-on-transfer'
      : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary';

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className={`fixed left-1/2 -translate-x-1/2 lg:left-auto lg:translate-x-0 lg:right-6 z-50 px-4 py-2.5 rounded-full text-xs font-semibold shadow-lg whitespace-nowrap max-w-[92vw] truncate ${
            isBottomNavVisible ? 'bottom-24 lg:bottom-6' : 'bottom-6'
          } ${toneClass}`}
        >
          {toast.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
