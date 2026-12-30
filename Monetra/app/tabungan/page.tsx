'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useFinance } from '@/components/finance-provider';
import { formatRupiah } from '@/lib/format';
import { AllocationTabs } from '@/components/allocation-tabs';
import { ModalSheet } from '@/components/modal-sheet';

export default function SavingsPage() {
  const {
    state,
    isBalanceHidden,
    totalSavingsSaved,
    totalSavingsTarget,
    addSavingsTarget,
    adjustSavingsTarget,
    deleteSavingsTarget,
  } = useFinance();

  const [newSheetOpen, setNewSheetOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newInitial, setNewInitial] = useState('');
  const [newWalletId, setNewWalletId] = useState('');

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustKind, setAdjustKind] = useState<'deposit' | 'withdraw'>('deposit');
  const [adjustTargetId, setAdjustTargetId] = useState(
    state.savingsTargets[0]?.id || ''
  );
  const [adjustWalletId, setAdjustWalletId] = useState('');
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustNote, setAdjustNote] = useState('');

  const pct =
    totalSavingsTarget > 0
      ? Math.min(100, Math.round((totalSavingsSaved / totalSavingsTarget) * 100))
      : 0;
  const remaining = Math.max(0, totalSavingsTarget - totalSavingsSaved);

  const openNewSheet = () => {
    setNewName('');
    setNewTarget('');
    setNewInitial('');
    setNewWalletId(state.wallets[0]?.id || '');
    setNewSheetOpen(true);
  };

  const openAdjust = (kind: 'deposit' | 'withdraw', targetId?: string) => {
    setAdjustKind(kind);
    setAdjustTargetId(targetId || state.savingsTargets[0]?.id || '');
    setAdjustWalletId(state.wallets[0]?.id || '');
    setAdjustAmount('');
    setAdjustNote('');
    setAdjustOpen(true);
  };

  const handleAddTarget = () => {
    const cleanTarget = parseInt(newTarget.replace(/\D/g, '') || '0', 10) || 0;
    const cleanInit = parseInt(newInitial.replace(/\D/g, '') || '0', 10) || 0;
    if (!newName.trim() || cleanTarget <= 0) return;
    const ok = addSavingsTarget(newName, cleanTarget, cleanInit, newWalletId || undefined);
    if (!ok) return;
    setNewName('');
    setNewTarget('');
    setNewInitial('');
    setNewSheetOpen(false);
  };

  const handleAdjust = () => {
    const amt = parseInt(adjustAmount.replace(/\D/g, '') || '0', 10) || 0;
    if (!adjustTargetId || amt <= 0) return;
    const ok = adjustSavingsTarget(
      adjustTargetId,
      amt,
      adjustKind,
      adjustNote,
      adjustWalletId || undefined
    );
    if (!ok) return;
    setAdjustOpen(false);
  };

  return (
    <div className="flex flex-col gap-6 pb-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
          Tabungan &amp; Target
        </h1>
        <button
          type="button"
          onClick={openNewSheet}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-savings dark:bg-dark-savings text-light-on-savings dark:text-dark-on-savings text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Target Baru
        </button>
      </header>

      <AllocationTabs />

      {/* Ringkasan Tabungan */}
      <section className="p-6 rounded-2xl bg-light-savings-container/55 dark:bg-dark-savings-container/30 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-light-on-savings-container dark:text-dark-on-savings-container">
            Total Saldo Tabungan
          </span>
          <span className="text-xs font-semibold tabular-nums text-light-savings dark:text-dark-savings">
            {pct}% tercapai
          </span>
        </div>

        <p className="text-3xl font-bold tracking-tight tabular-nums text-light-on-surface dark:text-dark-on-surface">
          {formatRupiah(totalSavingsSaved, isBalanceHidden)}
        </p>

        <div className="flex flex-col gap-1.5">
          <div className="w-full h-2.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high overflow-hidden">
            <div
              className="h-full rounded-full bg-light-savings dark:bg-dark-savings transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Target gabungan: {formatRupiah(totalSavingsTarget, isBalanceHidden)}
            {remaining > 0 && !isBalanceHidden
              ? ` (kurang ${formatRupiah(remaining)})`
              : ''}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:max-w-sm gap-2.5 pt-1">
          <button
            type="button"
            disabled={state.savingsTargets.length === 0}
            onClick={() => openAdjust('deposit')}
            className="min-h-[44px] rounded-full bg-light-savings dark:bg-dark-savings text-light-on-savings dark:text-dark-on-savings text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            Tambah Tabungan
          </button>
          <button
            type="button"
            disabled={state.savingsTargets.length === 0}
            onClick={() => openAdjust('withdraw')}
            className="min-h-[44px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors disabled:opacity-50"
          >
            Tarik Dana
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Target Aktif */}
        <section className="lg:col-span-7 flex flex-col gap-3">
          <h2 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Target Aktif
          </h2>

          {state.savingsTargets.length === 0 ? (
            <div className="p-8 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Belum ada target tabungan. Klik &ldquo;Target Baru&rdquo; untuk memulai.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {state.savingsTargets.map((item) => {
                const itemPct =
                  item.target > 0
                    ? Math.min(100, Math.round((item.saved / item.target) * 100))
                    : 0;
                return (
                  <article
                    key={item.id}
                    className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {item.name}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold tabular-nums text-light-savings dark:text-dark-savings">
                          {itemPct}%
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteSavingsTarget(item.id)}
                          aria-label={`Hapus target ${item.name}`}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-expense dark:hover:text-dark-expense hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-savings dark:bg-dark-savings transition-all"
                        style={{ width: `${itemPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {formatRupiah(item.saved, isBalanceHidden)} /{' '}
                        {formatRupiah(item.target, isBalanceHidden)}
                      </span>
                      <button
                        type="button"
                        onClick={() => openAdjust('deposit', item.id)}
                        className="text-xs font-semibold text-light-savings dark:text-dark-savings hover:underline whitespace-nowrap"
                      >
                        + Setor
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Riwayat Aktivitas */}
        <section className="lg:col-span-5 flex flex-col gap-3">
          <h2 className="text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            Riwayat Aktivitas
          </h2>
          {state.savingsActivities.length === 0 ? (
            <div className="p-8 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Belum ada aktivitas tabungan.
            </div>
          ) : (
            <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
              {state.savingsActivities.map((act) => (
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
                      act.kind === 'deposit'
                        ? 'text-light-income dark:text-dark-income'
                        : 'text-light-expense dark:text-dark-expense'
                    }`}
                  >
                    {isBalanceHidden
                      ? 'Rp ••••••'
                      : `${act.kind === 'deposit' ? '+' : '-'}${formatRupiah(act.amount)}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Sheet Target Baru */}
      <ModalSheet
        open={newSheetOpen}
        onClose={() => setNewSheetOpen(false)}
        title="Target Tabungan Baru"
      >
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nama target"
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
          />
          <input
            type="number"
            inputMode="numeric"
            value={newTarget}
            onChange={(e) => setNewTarget(e.target.value)}
            placeholder="Nominal target (Rp)"
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums text-light-on-surface dark:text-dark-on-surface"
          />
          <input
            type="number"
            inputMode="numeric"
            value={newInitial}
            onChange={(e) => setNewInitial(e.target.value)}
            placeholder="Saldo awal terkumpul (Rp, opsional)"
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums text-light-on-surface dark:text-dark-on-surface"
          />
          {(parseInt(newInitial.replace(/\D/g, '') || '0', 10) || 0) > 0 && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Sumber Saldo Awal
              </label>
              <select
                value={newWalletId}
                onChange={(e) => setNewWalletId(e.target.value)}
                aria-label="Pilih sumber saldo awal"
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
              >
                {state.wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.shortName} ({formatRupiah(w.balance)})
                  </option>
                ))}
                <option value="">Tanpa potong dompet (saldo awal)</option>
              </select>
            </div>
          )}
          <button
            type="button"
            onClick={handleAddTarget}
            className="w-full min-h-[48px] rounded-full bg-light-savings dark:bg-dark-savings text-light-on-savings dark:text-dark-on-savings text-sm font-semibold"
          >
            Simpan Target
          </button>
        </div>
      </ModalSheet>

      {/* Sheet Tambah / Tarik Tabungan */}
      <ModalSheet
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        title={adjustKind === 'deposit' ? 'Tambah Tabungan' : 'Tarik Dana Tabungan'}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Target Tabungan
            </label>
            <select
              value={adjustTargetId}
              onChange={(e) => setAdjustTargetId(e.target.value)}
              aria-label="Pilih target tabungan"
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
            >
              {state.savingsTargets.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({formatRupiah(t.saved)})
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {adjustKind === 'deposit' ? 'Sumber Dompet' : 'Tujuan Dompet'}
            </label>
            <select
              value={adjustWalletId}
              onChange={(e) => setAdjustWalletId(e.target.value)}
              aria-label={adjustKind === 'deposit' ? 'Pilih sumber dompet' : 'Pilih tujuan dompet'}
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
            value={adjustAmount}
            onChange={(e) => setAdjustAmount(e.target.value)}
            placeholder="Nominal (Rp)"
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums text-light-on-surface dark:text-dark-on-surface"
          />
          <input
            type="text"
            value={adjustNote}
            onChange={(e) => setAdjustNote(e.target.value)}
            placeholder="Catatan (opsional)..."
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
          />
          <button
            type="button"
            onClick={handleAdjust}
            className="w-full min-h-[48px] rounded-full bg-light-savings dark:bg-dark-savings text-light-on-savings dark:text-dark-on-savings text-sm font-semibold"
          >
            {adjustKind === 'deposit' ? 'Simpan Setoran' : 'Konfirmasi Penarikan'}
          </button>
        </div>
      </ModalSheet>
    </div>
  );
}
