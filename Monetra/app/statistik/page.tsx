'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useFinance } from '@/components/finance-provider';
import { formatRupiah, getMonthKey } from '@/lib/format';
import { MonthlyTrendChart, MonthlyTrendPoint } from '@/components/monthly-trend-chart';

const BAR_COLORS = [
  'bg-light-expense dark:bg-dark-expense',
  'bg-light-primary dark:bg-dark-primary',
  'bg-light-transfer dark:bg-dark-transfer',
  'bg-light-savings dark:bg-dark-savings',
  'bg-light-emergency dark:bg-dark-emergency',
];

export default function AnalyticsPage() {
  const { state, isBalanceHidden } = useFinance();
  const [period, setPeriod] = useState<'month' | '6m'>('month');

  const activeTxs = useMemo(() => {
    if (period === 'month') {
      return state.transactions.filter((t) => getMonthKey(t.date) === '2026-12');
    }
    return state.transactions;
  }, [state.transactions, period]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    let incomeCount = 0;
    for (const tx of activeTxs) {
      if (tx.type === 'income') {
        income += tx.amount;
        incomeCount += 1;
      } else if (tx.type === 'expense') {
        expense += tx.amount;
      }
    }
    const surplus = income - expense;
    const expenseRatio = income > 0 ? (expense / income) * 100 : 0;
    const savingsRatio = income > 0 ? Math.max(0, (surplus / income) * 100) : 0;
    return { income, expense, incomeCount, surplus, expenseRatio, savingsRatio };
  }, [activeTxs]);

  const monthlyTrend = useMemo<MonthlyTrendPoint[]>(() => {
    const months = [
      { key: '2026-07', month: 'Jul' },
      { key: '2026-08', month: 'Agu' },
      { key: '2026-09', month: 'Sep' },
      { key: '2026-10', month: 'Okt' },
      { key: '2026-11', month: 'Nov' },
      { key: '2026-12', month: 'Des' },
    ];
    return months.map((m) => {
      let income = 0;
      let expense = 0;
      for (const tx of state.transactions) {
        if (getMonthKey(tx.date) !== m.key) continue;
        if (tx.type === 'income') income += tx.amount;
        if (tx.type === 'expense') expense += tx.amount;
      }
      return { month: m.month, income, expense };
    });
  }, [state.transactions]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    let total = 0;
    for (const tx of activeTxs) {
      if (tx.type !== 'expense') continue;
      map.set(tx.category, (map.get(tx.category) || 0) + tx.amount);
      total += tx.amount;
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, amount]) => ({
        name,
        amount,
        pct: total > 0 ? Math.round((amount / total) * 100) : 0,
      }));
  }, [activeTxs]);

  const isDark = state.theme === 'dark';

  return (
    <div className="flex flex-col gap-6 pb-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
          Statistik &amp; Analisis
        </h1>

        <div className="inline-flex rounded-full bg-light-surface-container dark:bg-dark-surface-container p-1">
          <button
            type="button"
            onClick={() => setPeriod('month')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              period === 'month'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-semibold shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Bulan Ini
          </button>
          <button
            type="button"
            onClick={() => setPeriod('6m')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              period === '6m'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-semibold shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            6 Bulan
          </button>
        </div>
      </header>

      {/* Perbandingan Pemasukan vs Pengeluaran */}
      <section
        aria-label="Perbandingan Pemasukan dan Pengeluaran"
        className="grid grid-cols-2 gap-3 sm:gap-4 items-stretch"
      >
        <article className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
          <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Pemasukan
          </span>
          <span className="text-lg sm:text-2xl font-bold tabular-nums text-light-income dark:text-dark-income">
            {isBalanceHidden ? 'Rp ••••••••' : `+${formatRupiah(summary.income)}`}
          </span>
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {summary.incomeCount} transaksi masuk
          </span>
        </article>

        <article className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
          <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Pengeluaran
          </span>
          <span className="text-lg sm:text-2xl font-bold tabular-nums text-light-expense dark:text-dark-expense">
            {isBalanceHidden ? 'Rp ••••••••' : `-${formatRupiah(summary.expense)}`}
          </span>
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {summary.expenseRatio.toLocaleString('id-ID', {
              maximumFractionDigits: 1,
            })}
            % dari pemasukan
          </span>
        </article>
      </section>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Tren Bulanan */}
        <section
          aria-label="Tren Keuangan Bulanan"
          className="lg:col-span-7 p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Tren Bulanan
            </h2>
            <span className="text-xs font-semibold tabular-nums text-light-income dark:text-dark-income">
              Rasio Tabungan{' '}
              {summary.savingsRatio.toLocaleString('id-ID', {
                maximumFractionDigits: 1,
              })}
              %
            </span>
          </div>

          <MonthlyTrendChart
            data={monthlyTrend}
            isDark={isDark}
            masked={isBalanceHidden}
          />

          <div className="flex items-center gap-5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-light-income dark:bg-dark-income" />
              Pemasukan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-light-expense dark:bg-dark-expense" />
              Pengeluaran
            </span>
          </div>
        </section>

        {/* Pengeluaran per Kategori */}
        <section
          aria-label="Pengeluaran per Kategori"
          className="lg:col-span-5 p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
        >
          <h2 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Pengeluaran per Kategori
          </h2>

          {categoryBreakdown.length === 0 ? (
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant py-6 text-center">
              Belum ada data pengeluaran pada periode ini.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {categoryBreakdown.map((item, idx) => (
                <div key={item.name} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-light-on-surface dark:text-dark-on-surface font-medium truncate">
                      {item.name}
                    </span>
                    <span className="tabular-nums font-semibold text-light-on-surface dark:text-dark-on-surface shrink-0">
                      {formatRupiah(item.amount, isBalanceHidden)} ({item.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        BAR_COLORS[idx % BAR_COLORS.length]
                      }`}
                      style={{ width: `${Math.max(item.pct, 2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Ringkasan Surplus Tersimpan */}
      <section
        aria-label="Ringkasan Tabungan"
        className="p-5 rounded-2xl bg-light-savings-container/45 dark:bg-dark-savings-container/30 border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-4"
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-light-on-savings-container dark:text-dark-on-savings-container">
            Surplus Tersimpan {period === 'month' ? 'Bulan Ini' : '6 Bulan'}
          </span>
          <span className="text-xl sm:text-2xl font-bold tabular-nums text-light-savings dark:text-dark-savings">
            {isBalanceHidden
              ? 'Rp ••••••••'
              : `${summary.surplus >= 0 ? '+' : '-'}${formatRupiah(summary.surplus)}`}
          </span>
        </div>
        <Link
          href="/tabungan"
          className="px-4 py-2.5 rounded-full bg-light-savings dark:bg-dark-savings text-light-on-savings dark:text-dark-on-savings text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          Lihat Target
        </Link>
      </section>
    </div>
  );
}
