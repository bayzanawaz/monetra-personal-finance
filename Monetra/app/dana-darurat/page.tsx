'use client';

import React, { useState } from 'react';
import { Shield, SlidersHorizontal } from 'lucide-react';
import { useFinance } from '@/components/finance-provider';
import { formatRupiah } from '@/lib/format';
import { AllocationTabs } from '@/components/allocation-tabs';
import { ModalSheet } from '@/components/modal-sheet';

export default function EmergencyFundPage() {
  const {
    state,
    isBalanceHidden,
    adjustEmergencyFund,
    updateEmergencyTarget,
  } = useFinance();

  const [allocOpen, setAllocOpen] = useState(false);
  const [allocKind, setAllocKind] = useState<'add' | 'claim'>('add');
  const [allocWalletId, setAllocWalletId] = useState('');
  const [allocAmount, setAllocAmount] = useState('');
  const [allocNote, setAllocNote] = useState('');

  const [targetOpen, setTargetOpen] = useState(false);
  const [baseExpense, setBaseExpense] = useState(
    String(state.emergencyFund.monthlyExpenseBase)
  );
  const [months, setMonths] = useState(String(state.emergencyFund.targetMonths));

  const targetTotal =
    state.emergencyFund.monthlyExpenseBase * state.emergencyFund.targetMonths;
  const pct =
    targetTotal > 0
      ? Math.min(100, Math.round((state.emergencyFund.balance / targetTotal) * 100))
      : 0;
  const monthsCovered =
    state.emergencyFund.monthlyExpenseBase > 0
      ? state.emergencyFund.balance / state.emergencyFund.monthlyExpenseBase
      : 0;

  const openAlloc = (kind: 'add' | 'claim') => {
    setAllocKind(kind);
    setAllocWalletId(state.wallets[0]?.id || '');
    setAllocAmount('');
    setAllocNote('');
    setAllocOpen(true);
  };

  const handleSaveAlloc = () => {
    const num = parseInt(allocAmount.replace(/\D/g, '') || '0', 10) || 0;
    if (num <= 0) return;
    const ok = adjustEmergencyFund(num, allocKind, allocNote, allocWalletId || undefined);
    if (!ok) return;
    setAllocOpen(false);
  };

  const handleSaveTarget = () => {
    const exp = parseInt(baseExpense.replace(/\D/g, '') || '0', 10) || 0;
    const m = parseInt(months || '6', 10) || 6;
    if (exp <= 0) return;
    updateEmergencyTarget(exp, m);
    setTargetOpen(false);
  };

  return (
    <div className="flex flex-col gap-6 pb-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Dana Darurat
          </h1>
          <span className="text-xs text-light-emergency dark:text-dark-emergency font-medium">
            Alokasi Terpisah
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setBaseExpense(String(state.emergencyFund.monthlyExpenseBase));
            setMonths(String(state.emergencyFund.targetMonths));
            setTargetOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Atur Target
        </button>
      </header>

      <AllocationTabs />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Summary Card */}
          <section className="p-6 rounded-2xl bg-light-emergency-container/55 dark:bg-dark-emergency-container/30 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-light-on-emergency-container dark:text-dark-on-emergency-container">
                Total Dana Darurat
              </span>
              <span className="text-xs font-semibold tabular-nums text-light-emergency dark:text-dark-emergency">
                {pct}% ({monthsCovered.toLocaleString('id-ID', { maximumFractionDigits: 1 })} Bulan)
              </span>
            </div>

            <p className="text-3xl font-bold tracking-tight tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {formatRupiah(state.emergencyFund.balance, isBalanceHidden)}
            </p>

            <div className="flex flex-col gap-1.5">
              <div className="w-full h-2.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-emergency dark:bg-dark-emergency transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {targetTotal > 0
                  ? `Target ideal ${state.emergencyFund.targetMonths} bulan pengeluaran: ${formatRupiah(targetTotal, isBalanceHidden)}`
                  : 'Target belum diatur. Klik "Atur Target" untuk menentukan nominal ideal.'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => openAlloc('add')}
                className="min-h-[44px] rounded-full bg-light-emergency dark:bg-dark-emergency text-light-on-emergency dark:text-dark-on-emergency text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                Tambah Dana
              </button>
              <button
                type="button"
                onClick={() => openAlloc('claim')}
                className="min-h-[44px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
              >
                Kurangi Dana
              </button>
            </div>
          </section>

          {/* Info Pemisahan Pencatatan */}
          <div className="p-4 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-3">
            <Shield className="w-5 h-5 text-light-emergency dark:text-dark-emergency shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Saat Anda memilih dompet sumber atau tujuan, saldo dompet ikut berpindah otomatis tanpa mengubah laporan pemasukan dan pengeluaran.
            </p>
          </div>
        </div>

        {/* Riwayat Alokasi */}
        <section className="lg:col-span-6 flex flex-col gap-3">
          <h2 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Riwayat Alokasi
          </h2>
          {state.emergencyFund.activities.length === 0 ? (
            <div className="p-8 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Belum ada riwayat alokasi dana darurat.
            </div>
          ) : (
            <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
              {state.emergencyFund.activities.map((act) => (
                <li
                  key={act.id}
                  className="px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {act.title}
                    </span>
                    <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {act.subtitle}
                    </span>
                  </div>
                  <span
                    className={`text-sm font-semibold tabular-nums shrink-0 whitespace-nowrap ${
                      act.kind === 'add'
                        ? 'text-light-income dark:text-dark-income'
                        : 'text-light-expense dark:text-dark-expense'
                    }`}
                  >
                    {isBalanceHidden
                      ? 'Rp ••••••'
                      : `${act.kind === 'add' ? '+' : '-'}${formatRupiah(act.amount)}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Add / Claim Sheet */}
      <ModalSheet
        open={allocOpen}
        onClose={() => setAllocOpen(false)}
        title={allocKind === 'add' ? 'Tambah Alokasi Dana' : 'Kurangi Alokasi Dana'}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {allocKind === 'add' ? 'Sumber Dompet' : 'Tujuan Dompet'}
            </label>
            <select
              value={allocWalletId}
              onChange={(e) => setAllocWalletId(e.target.value)}
              aria-label={allocKind === 'add' ? 'Pilih sumber dompet' : 'Pilih tujuan dompet'}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
            >
              {state.wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.shortName} ({formatRupiah(w.balance)})
                </option>
              ))}
              <option value="">Tanpa ubah saldo dompet</option>
            </select>
          </div>
          <input
            type="number"
            inputMode="numeric"
            value={allocAmount}
            onChange={(e) => setAllocAmount(e.target.value)}
            placeholder="Nominal (Rp)"
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums text-light-on-surface dark:text-dark-on-surface"
          />
          <input
            type="text"
            value={allocNote}
            onChange={(e) => setAllocNote(e.target.value)}
            placeholder="Catatan alokasi..."
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
          />
          <button
            type="button"
            onClick={handleSaveAlloc}
            className="w-full min-h-[48px] rounded-full bg-light-emergency dark:bg-dark-emergency text-light-on-emergency dark:text-dark-on-emergency text-sm font-semibold"
          >
            Simpan Alokasi
          </button>
        </div>
      </ModalSheet>

      {/* Edit Target Sheet */}
      <ModalSheet
        open={targetOpen}
        onClose={() => setTargetOpen(false)}
        title="Atur Target Dana Darurat"
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Pengeluaran Bulanan Ideal (Rp)
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={baseExpense}
              onChange={(e) => setBaseExpense(e.target.value)}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Target Jumlah Bulan (1–24)
            </label>
            <input
              type="number"
              min={1}
              max={24}
              value={months}
              onChange={(e) => setMonths(e.target.value)}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums text-light-on-surface dark:text-dark-on-surface"
            />
          </div>
          <button
            type="button"
            onClick={handleSaveTarget}
            className="w-full min-h-[48px] rounded-full bg-light-emergency dark:bg-dark-emergency text-light-on-emergency dark:text-dark-on-emergency text-sm font-semibold"
          >
            Simpan Target
          </button>
        </div>
      </ModalSheet>
    </div>
  );
}
