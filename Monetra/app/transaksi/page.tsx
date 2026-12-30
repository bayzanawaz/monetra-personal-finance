'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Search,
  Calendar,
  ArrowLeftRight,
  ChevronDown,
  X,
  Plus,
} from 'lucide-react';
import { useFinance } from '@/components/finance-provider';
import {
  AVAILABLE_MONTHS,
  formatFullDateLabel,
  formatSignedRupiah,
  getMonthKey,
} from '@/lib/format';
import { AppIcon } from '@/lib/icons';
import { Transaction, TransactionType } from '@/lib/types';
import { ModalSheet } from '@/components/modal-sheet';

function TransactionsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialWalletId = searchParams.get('wallet') || 'all';

  const { state, isBalanceHidden, deleteTransaction } = useFinance();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [monthFilter, setMonthFilter] = useState<string>('2026-12');
  const [walletFilter, setWalletFilter] = useState<string>(initialWalletId);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const walletMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const w of state.wallets) {
      map.set(w.id, w.shortName);
    }
    return map;
  }, [state.wallets]);

  const filteredTransactions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...state.transactions]
      .filter((tx) => {
        if (monthFilter !== 'all' && getMonthKey(tx.date) !== monthFilter) {
          return false;
        }
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (
          walletFilter !== 'all' &&
          tx.walletId !== walletFilter &&
          tx.toWalletId !== walletFilter
        ) {
          return false;
        }
        if (!q) return true;
        const wName = (walletMap.get(tx.walletId) || '').toLowerCase();
        const toName = tx.toWalletId
          ? (walletMap.get(tx.toWalletId) || '').toLowerCase()
          : '';
        return (
          tx.title.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          wName.includes(q) ||
          toName.includes(q) ||
          (tx.note || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const keyA = `${a.date} ${a.time}`;
        const keyB = `${b.date} ${b.time}`;
        return keyB.localeCompare(keyA);
      });
  }, [state.transactions, monthFilter, typeFilter, walletFilter, query, walletMap]);

  const todayTxs = filteredTransactions.filter((t) => t.date === '2026-12-28');
  const earlierTxs = filteredTransactions.filter((t) => t.date !== '2026-12-28');

  const getSubtitle = (tx: Transaction) => {
    if (tx.type === 'transfer') {
      const from = walletMap.get(tx.walletId) || 'Dompet';
      const to = walletMap.get(tx.toWalletId || '') || 'Dompet';
      return `${from} → ${to}`;
    }
    const w = walletMap.get(tx.walletId) || 'Dompet';
    return `${tx.category} · ${w}`;
  };

  const handleDelete = () => {
    if (!selectedTx) return;
    deleteTransaction(selectedTx.id);
    setConfirmingDelete(false);
    setSelectedTx(null);
  };

  const activeWalletLabel =
    walletFilter !== 'all' ? walletMap.get(walletFilter) : null;

  return (
    <div className="flex flex-col gap-5 pb-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
          Riwayat Transaksi
        </h1>

        <div className="relative shrink-0">
          <Calendar
            className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Filter bulan"
            className="appearance-none pl-8 pr-7 py-2 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            <option value="all">Semua Bulan</option>
            {AVAILABLE_MONTHS.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
        </div>
      </header>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-[18px] h-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari transaksi, kategori, atau dompet..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'expense', label: 'Pengeluaran' },
              { id: 'income', label: 'Pemasukan' },
              { id: 'transfer', label: 'Transfer' },
            ] as const
          ).map((chip) => {
            const active = typeFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setTypeFilter(chip.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-semibold'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeWalletLabel && (
        <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs">
          <span>Menampilkan transaksi untuk dompet: <strong>{activeWalletLabel}</strong></span>
          <button
            type="button"
            onClick={() => {
              setWalletFilter('all');
              router.replace('/transaksi');
            }}
            className="inline-flex items-center gap-1 font-semibold hover:underline"
          >
            <X className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      )}

      {/* Transaction Groups */}
      {filteredTransactions.length === 0 ? (
        <section className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-10 text-center flex flex-col items-center gap-3">
          <p className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
            Tidak ada transaksi ditemukan
          </p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
            Ubah filter pencarian atau catat transaksi baru untuk melihat riwayat keuangan Anda.
          </p>
          <Link
            href="/catat/pengeluaran"
            className="inline-flex items-center gap-1.5 mt-1 px-4 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Catat Transaksi
          </Link>
        </section>
      ) : (
        <div className="flex flex-col gap-5">
          {todayTxs.length > 0 && (
            <section aria-label="Transaksi Hari Ini" className="flex flex-col gap-2">
              <h2 className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Hari Ini · 28 Des
              </h2>
              <TransactionList
                items={todayTxs}
                getSubtitle={getSubtitle}
                masked={isBalanceHidden}
                onSelect={(tx) => {
                  setSelectedTx(tx);
                  setConfirmingDelete(false);
                }}
              />
            </section>
          )}

          {earlierTxs.length > 0 && (
            <section aria-label="Transaksi Sebelumnya" className="flex flex-col gap-2">
              <h2 className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {todayTxs.length > 0 ? 'Kemarin & Sebelumnya' : 'Daftar Transaksi'}
              </h2>
              <TransactionList
                items={earlierTxs}
                getSubtitle={getSubtitle}
                masked={isBalanceHidden}
                onSelect={(tx) => {
                  setSelectedTx(tx);
                  setConfirmingDelete(false);
                }}
              />
            </section>
          )}
        </div>
      )}

      {/* Detail Transaksi Modal / Bottom Sheet */}
      <ModalSheet
        open={Boolean(selectedTx)}
        onClose={() => {
          setSelectedTx(null);
          setConfirmingDelete(false);
        }}
        title={selectedTx?.title || 'Detail Transaksi'}
      >
        {selectedTx && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <span
                className={`text-3xl font-bold tabular-nums tracking-tight ${
                  selectedTx.type === 'income'
                    ? 'text-light-income dark:text-dark-income'
                    : selectedTx.type === 'expense'
                    ? 'text-light-expense dark:text-dark-expense'
                    : 'text-light-transfer dark:text-dark-transfer'
                }`}
              >
                {formatSignedRupiah(
                  selectedTx.amount,
                  selectedTx.type,
                  isBalanceHidden
                )}
              </span>
              <span className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {getSubtitle(selectedTx)}
              </span>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {formatFullDateLabel(selectedTx.date)}, {selectedTx.time}
              </span>
              {selectedTx.note && (
                <p className="mt-2 p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-xs text-light-on-surface dark:text-dark-on-surface">
                  Catatan: {selectedTx.note}
                </p>
              )}
            </div>

            {confirmingDelete ? (
              <div className="flex flex-col gap-3 p-3.5 rounded-xl bg-light-error-container/50 dark:bg-dark-error-container/40 border border-light-error/30 dark:border-dark-error/30">
                <p className="text-xs font-medium text-light-on-error-container dark:text-dark-on-error-container">
                  Hapus transaksi ini? Saldo dompet terkait akan otomatis dikembalikan.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="min-h-[42px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="min-h-[42px] rounded-full bg-light-expense dark:bg-dark-expense text-light-on-expense dark:text-dark-on-expense text-xs font-semibold"
                  >
                    Ya, Hapus
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href={`/catat/${
                    selectedTx.type === 'income'
                      ? 'pemasukan'
                      : selectedTx.type === 'transfer'
                      ? 'transfer'
                      : 'pengeluaran'
                  }?edit=${selectedTx.id}`}
                  className="min-h-[44px] rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-sm font-semibold flex items-center justify-center hover:opacity-90 transition-opacity"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="min-h-[44px] rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  Hapus
                </button>
              </div>
            )}
          </div>
        )}
      </ModalSheet>
    </div>
  );
}

function TransactionList({
  items,
  getSubtitle,
  masked,
  onSelect,
}: {
  items: Transaction[];
  getSubtitle: (tx: Transaction) => string;
  masked: boolean;
  onSelect: (tx: Transaction) => void;
}) {
  return (
    <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
      {items.map((tx) => {
        const iconStyle =
          tx.type === 'income'
            ? 'bg-light-income-container dark:bg-dark-income-container text-light-on-income-container dark:text-dark-on-income-container'
            : tx.type === 'transfer'
            ? 'bg-light-transfer-container dark:bg-dark-transfer-container text-light-on-transfer-container dark:text-dark-on-transfer-container'
            : 'bg-light-expense-container dark:bg-dark-expense-container text-light-on-expense-container dark:text-dark-on-expense-container';

        const amountColor =
          tx.type === 'income'
            ? 'text-light-income dark:text-dark-income'
            : tx.type === 'transfer'
            ? 'text-light-transfer dark:text-dark-transfer'
            : 'text-light-expense dark:text-dark-expense';

        return (
          <li key={tx.id}>
            <button
              type="button"
              onClick={() => onSelect(tx)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors min-h-[64px]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconStyle}`}
                >
                  {tx.type === 'transfer' ? (
                    <ArrowLeftRight className="w-[18px] h-[18px]" />
                  ) : (
                    <AppIcon name={tx.categoryIcon} className="w-[18px] h-[18px]" />
                  )}
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                    {tx.title}
                  </span>
                  <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {getSubtitle(tx)} · {formatFullDateLabel(tx.date)}
                  </span>
                </div>
              </div>
              <span
                className={`text-sm font-semibold tabular-nums shrink-0 whitespace-nowrap ${amountColor}`}
              >
                {formatSignedRupiah(tx.amount, tx.type, masked)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-light-on-surface-variant">Memuat riwayat...</div>}>
      <TransactionsContent />
    </Suspense>
  );
}
