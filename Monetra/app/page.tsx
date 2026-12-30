'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Eye,
  EyeOff,
  Moon,
  Sun,
  Settings,
  ArrowDownLeft,
  ArrowUpRight,
  PlusCircle,
  MinusCircle,
  ArrowLeftRight,
  Flag,
  Shield,
  ChevronDown,
  Plus,
  Wallet,
} from 'lucide-react';
import { useFinance } from '@/components/finance-provider';
import {
  AVAILABLE_MONTHS,
  formatCompactRupiah,
  formatRupiah,
  getGreetingId,
  getInitials,
  getMonthKey,
} from '@/lib/format';
import { AppIcon } from '@/lib/icons';
import { CashflowChart, CashflowPoint } from '@/components/cashflow-chart';

type ChartRange = '7h' | '1b' | '12b';

export default function DashboardPage() {
  const {
    state,
    hydrated,
    isBalanceHidden,
    toggleBalanceHidden,
    toggleTheme,
    totalWalletBalance,
    totalSavingsSaved,
    totalSavingsTarget,
    totalAssets,
  } = useFinance();

  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [chartRange, setChartRange] = useState<ChartRange>('7h');

  const selectedMonthLabel =
    AVAILABLE_MONTHS.find((m) => m.key === selectedMonth)?.label || 'Des 2026';

  const monthTotals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of state.transactions) {
      if (getMonthKey(tx.date) !== selectedMonth) continue;
      if (tx.type === 'income') income += tx.amount;
      if (tx.type === 'expense') expense += tx.amount;
    }
    return { income, expense, surplus: income - expense };
  }, [state.transactions, selectedMonth]);

  const chartData = useMemo<CashflowPoint[]>(() => {
    if (chartRange === '7h') {
      const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
      const buckets = days.map((label) => ({ label, income: 0, expense: 0 }));
      for (const tx of state.transactions) {
        if (getMonthKey(tx.date) !== selectedMonth) continue;
        const dayNum = parseInt(tx.date.slice(8, 10), 10) || 1;
        const idx = (dayNum - 1) % 7;
        if (tx.type === 'income') buckets[idx].income += tx.amount;
        if (tx.type === 'expense') buckets[idx].expense += tx.amount;
      }
      return buckets;
    }
    if (chartRange === '1b') {
      const monthTxs = state.transactions.filter(
        (tx) => getMonthKey(tx.date) === selectedMonth
      );
      const weeks = [
        { label: 'Mg 1', income: 0, expense: 0 },
        { label: 'Mg 2', income: 0, expense: 0 },
        { label: 'Mg 3', income: 0, expense: 0 },
        { label: 'Mg 4', income: 0, expense: 0 },
      ];
      for (const tx of monthTxs) {
        const day = parseInt(tx.date.slice(8, 10), 10) || 1;
        const wIdx = Math.min(3, Math.floor((day - 1) / 8));
        if (tx.type === 'income') weeks[wIdx].income += tx.amount;
        if (tx.type === 'expense') weeks[wIdx].expense += tx.amount;
      }
      return weeks;
    }
    // 12b: Build yearly overview anchored with real Jul-Des totals
    const months = [
      { key: '2026-07', label: 'Jul' },
      { key: '2026-08', label: 'Agu' },
      { key: '2026-09', label: 'Sep' },
      { key: '2026-10', label: 'Okt' },
      { key: '2026-11', label: 'Nov' },
      { key: '2026-12', label: 'Des' },
    ];
    return months.map((m) => {
      let income = 0;
      let expense = 0;
      for (const tx of state.transactions) {
        if (getMonthKey(tx.date) !== m.key) continue;
        if (tx.type === 'income') income += tx.amount;
        if (tx.type === 'expense') expense += tx.amount;
      }
      return { label: m.label, income, expense };
    });
  }, [chartRange, selectedMonth, state.transactions]);

  const displayedSurplus = useMemo(() => {
    if (chartRange === '12b') {
      return chartData.reduce((acc, p) => acc + (p.income - p.expense), 0);
    }
    return monthTotals.surplus;
  }, [chartData, chartRange, monthTotals.surplus]);

  const savingsPct =
    totalSavingsTarget > 0
      ? Math.min(100, Math.round((totalSavingsSaved / totalSavingsTarget) * 100))
      : 0;

  const emergencyTarget =
    state.emergencyFund.monthlyExpenseBase * state.emergencyFund.targetMonths;
  const emergencyPct =
    emergencyTarget > 0
      ? Math.min(100, Math.round((state.emergencyFund.balance / emergencyTarget) * 100))
      : 0;

  const isDark = state.theme === 'dark';

  const walletToneClasses: Record<string, string> = {
    transfer:
      'bg-light-transfer-container dark:bg-dark-transfer-container text-light-on-transfer-container dark:text-dark-on-transfer-container',
    savings:
      'bg-light-savings-container dark:bg-dark-savings-container text-light-on-savings-container dark:text-dark-on-savings-container',
    income:
      'bg-light-income-container dark:bg-dark-income-container text-light-on-income-container dark:text-dark-on-income-container',
    emergency:
      'bg-light-emergency-container dark:bg-dark-emergency-container text-light-on-emergency-container dark:text-dark-on-emergency-container',
  };

  return (
    <div className="flex flex-col gap-6 pb-2">
      {/* Header: Greeting & Privacy / Theme / Settings Controls */}
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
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
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {hydrated ? getGreetingId() : 'Halo,'}
            </span>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface truncate">
              {state.profile.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleBalanceHidden}
            aria-label={
              isBalanceHidden ? 'Tampilkan nominal saldo' : 'Sembunyikan nominal saldo'
            }
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container active:scale-95 transition-all"
          >
            {isBalanceHidden ? (
              <EyeOff className="w-[19px] h-[19px]" />
            ) : (
              <Eye className="w-[19px] h-[19px]" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container active:scale-95 transition-all"
          >
            {isDark ? (
              <Sun className="w-[19px] h-[19px]" />
            ) : (
              <Moon className="w-[19px] h-[19px]" />
            )}
          </button>
          <Link
            href="/pengaturan"
            aria-label="Buka pengaturan"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container active:scale-95 transition-all"
          >
            <Settings className="w-[19px] h-[19px]" />
          </Link>
        </div>
      </header>

      {/* Top Grid: Hero Balance + Quick Actions | Cashflow Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* 1. Hero Card: Total Saldo */}
          <article className="p-6 rounded-2xl bg-light-primary-container dark:bg-dark-surface-container-high text-light-on-primary dark:text-dark-on-surface flex flex-col justify-between gap-5 flex-1">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-light-on-primary-container dark:text-dark-on-surface-variant">
                  Saldo Siap Pakai (Dompet)
                </span>
                <span className="text-xs font-medium text-light-on-primary-container/90 dark:text-dark-primary">
                  {selectedMonthLabel}
                </span>
              </div>
              <p className="text-3xl sm:text-[34px] font-bold tracking-tight tabular-nums leading-tight">
                {formatRupiah(totalWalletBalance, isBalanceHidden)}
              </p>
              <span className="text-xs text-light-on-primary-container/90 dark:text-dark-on-surface-variant tabular-nums">
                Total Aset: <strong className="font-semibold text-white dark:text-dark-on-surface">{formatRupiah(totalAssets, isBalanceHidden)}</strong>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/15 dark:border-dark-outline-variant">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-light-income-container dark:bg-dark-income-container text-light-on-income-container dark:text-dark-on-income-container flex items-center justify-center shrink-0">
                  <ArrowDownLeft className="w-[18px] h-[18px]" strokeWidth={2.2} />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs text-light-on-primary-container dark:text-dark-on-surface-variant">
                    Pemasukan
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-white dark:text-dark-income truncate">
                    {isBalanceHidden
                      ? 'Rp ••••••'
                      : `+${formatRupiah(monthTotals.income)}`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-light-expense-container dark:bg-dark-expense-container text-light-on-expense-container dark:text-dark-on-expense-container flex items-center justify-center shrink-0">
                  <ArrowUpRight className="w-[18px] h-[18px]" strokeWidth={2.2} />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs text-light-on-primary-container dark:text-dark-on-surface-variant">
                    Pengeluaran
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-white dark:text-dark-expense truncate">
                    {isBalanceHidden
                      ? 'Rp ••••••'
                      : `-${formatRupiah(monthTotals.expense)}`}
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* 2. Quick Actions */}
          <section aria-label="Aksi Cepat" className="grid grid-cols-4 gap-2">
            <Link
              href="/catat/pemasukan"
              className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-2xl hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <span className="w-12 h-12 rounded-full bg-light-income-container dark:bg-dark-income-container text-light-on-income-container dark:text-dark-on-income-container flex items-center justify-center">
                <PlusCircle className="w-5 h-5" />
              </span>
              <span className="text-xs font-medium text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                Pemasukan
              </span>
            </Link>

            <Link
              href="/catat/pengeluaran"
              className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-2xl hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <span className="w-12 h-12 rounded-full bg-light-expense-container dark:bg-dark-expense-container text-light-on-expense-container dark:text-dark-on-expense-container flex items-center justify-center">
                <MinusCircle className="w-5 h-5" />
              </span>
              <span className="text-xs font-medium text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                Pengeluaran
              </span>
            </Link>

            <Link
              href="/catat/transfer"
              className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-2xl hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <span className="w-12 h-12 rounded-full bg-light-transfer-container dark:bg-dark-transfer-container text-light-on-transfer-container dark:text-dark-on-transfer-container flex items-center justify-center">
                <ArrowLeftRight className="w-5 h-5" />
              </span>
              <span className="text-xs font-medium text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                Transfer
              </span>
            </Link>

            <Link
              href="/tabungan"
              className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-2xl hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <span className="w-12 h-12 rounded-full bg-light-savings-container dark:bg-dark-savings-container text-light-on-savings-container dark:text-dark-on-savings-container flex items-center justify-center">
                <Flag className="w-5 h-5" />
              </span>
              <span className="text-xs font-medium text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                Target
              </span>
            </Link>
          </section>
        </div>

        {/* 3. Arus Kas Chart Card */}
        <section
          aria-label="Grafik Arus Kas"
          className="lg:col-span-7 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              Arus Kas
            </h2>
            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="Pilih bulan arus kas"
                className="appearance-none pl-3.5 pr-8 py-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-medium cursor-pointer"
              >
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
          </div>

          <article className="flex-1 p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="grid grid-cols-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container p-1 sm:w-[260px]">
                {(
                  [
                    { id: '7h', label: '7 Hari' },
                    { id: '1b', label: '1 Bulan' },
                    { id: '12b', label: '12 Bulan' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setChartRange(tab.id)}
                    className={`py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                      chartRange === tab.id
                        ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-semibold shadow-xs'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <span
                className={`text-xs font-semibold tabular-nums ${
                  displayedSurplus >= 0
                    ? 'text-light-income dark:text-dark-income'
                    : 'text-light-expense dark:text-dark-expense'
                }`}
              >
                {displayedSurplus >= 0 ? 'Surplus ' : 'Defisit '}
                {isBalanceHidden
                  ? 'Rp ••••••••'
                  : `${displayedSurplus >= 0 ? '+' : '-'}${formatRupiah(displayedSurplus)}`}
              </span>
            </div>

            <div className="flex items-center gap-5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-light-income dark:bg-dark-income" />
                Masuk
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-light-expense dark:bg-dark-expense" />
                Keluar
              </span>
            </div>

            <CashflowChart
              data={chartData}
              isDark={isDark}
              masked={isBalanceHidden}
            />
          </article>
        </section>
      </div>

      {/* 4. Dompet Saya */}
      <section aria-label="Dompet Saya" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
            Dompet Saya
          </h2>
          <Link
            href="/dompet"
            className="text-sm font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
          >
            Kelola
          </Link>
        </div>

        {state.wallets.length === 0 ? (
          <div className="p-6 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <span className="hidden sm:flex w-10 h-10 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" />
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Belum ada dompet
                </span>
                <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Tambahkan rekening bank, e-wallet, atau uang tunai Anda sendiri.
                </span>
              </div>
            </div>
            <Link
              href="/dompet"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Tambah Dompet
            </Link>
          </div>
        ) : (
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible">
            {state.wallets.map((wallet) => (
              <Link
                key={wallet.id}
                href={`/transaksi?wallet=${wallet.id}`}
                className="min-w-[180px] sm:min-w-0 p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4 shrink-0 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      walletToneClasses[wallet.tone] || walletToneClasses.transfer
                    }`}
                  >
                    <AppIcon name={wallet.icon} className="w-[18px] h-[18px]" />
                  </span>
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    {wallet.lastDigits
                      ? `•••• ${wallet.lastDigits}`
                      : wallet.type === 'cash'
                      ? 'Fisik'
                      : 'E-Wallet'}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {wallet.shortName}
                  </h3>
                  <p className="text-lg font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    {formatRupiah(wallet.balance, isBalanceHidden)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 5. Alokasi Tabungan & Dana Darurat */}
      <section
        aria-label="Alokasi Tabungan dan Dana Darurat"
        className="grid grid-cols-2 gap-3 sm:gap-4 items-stretch"
      >
        <Link
          href="/tabungan"
          className="h-full p-4 sm:p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="w-9 h-9 rounded-full bg-light-savings-container dark:bg-dark-savings-container text-light-on-savings-container dark:text-dark-on-savings-container flex items-center justify-center shrink-0">
              <Flag className="w-[18px] h-[18px]" />
            </span>
            <span className="text-xs font-semibold tabular-nums text-light-savings dark:text-dark-savings">
              {savingsPct}%
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Tabungan
            </h3>
            <p className="text-sm sm:text-base font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface truncate">
              {formatRupiah(totalSavingsSaved, isBalanceHidden)}
            </p>
            <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden mt-1">
              <div
                className="h-full rounded-full bg-light-savings dark:bg-dark-savings transition-all"
                style={{ width: `${savingsPct}%` }}
              />
            </div>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Target {formatCompactRupiah(totalSavingsTarget)}
            </span>
          </div>
        </Link>

        <Link
          href="/dana-darurat"
          className="h-full p-4 sm:p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="w-9 h-9 rounded-full bg-light-emergency-container dark:bg-dark-emergency-container text-light-on-emergency-container dark:text-dark-on-emergency-container flex items-center justify-center shrink-0">
              <Shield className="w-[18px] h-[18px]" />
            </span>
            <span className="text-xs font-semibold tabular-nums text-light-emergency dark:text-dark-emergency">
              {emergencyPct}%
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Dana Darurat
            </h3>
            <p className="text-sm sm:text-base font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface truncate">
              {formatRupiah(state.emergencyFund.balance, isBalanceHidden)}
            </p>
            <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden mt-1">
              <div
                className="h-full rounded-full bg-light-emergency dark:bg-dark-emergency transition-all"
                style={{ width: `${emergencyPct}%` }}
              />
            </div>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Alokasi Terpisah
            </span>
          </div>
        </Link>
      </section>
    </div>
  );
}
