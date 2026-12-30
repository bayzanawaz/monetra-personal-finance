'use client';

import React, { Suspense, useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Plus,
  ArrowLeftRight,
  AlertCircle,
  Info,
} from 'lucide-react';
import { useFinance } from '@/components/finance-provider';
import { TransactionType, WalletType } from '@/lib/types';
import { formatRupiah, getCurrentIsoDate } from '@/lib/format';
import { AppIcon } from '@/lib/icons';
import { NumericKeypad } from '@/components/numeric-keypad';
import { ModalSheet } from '@/components/modal-sheet';

function EntryFormInner({ mode }: { mode: TransactionType }) {
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');
  const { state, hydrated } = useFinance();

  const editingTx = useMemo(
    () => (editId ? state.transactions.find((t) => t.id === editId) : undefined),
    [editId, state.transactions]
  );

  const formKey = `${mode}-${editId || 'new'}-${hydrated ? 'h' : 's'}-${editingTx?.id || 'none'}`;
  return <EntryFormFields key={formKey} mode={mode} editingTx={editingTx} />;
}

function EntryFormFields({
  mode,
  editingTx,
}: {
  mode: TransactionType;
  editingTx: ReturnType<typeof useFinance>['state']['transactions'][number] | undefined;
}) {
  const router = useRouter();
  const {
    state,
    addTransaction,
    updateTransaction,
    addWallet,
    showToast,
  } = useFinance();

  const defaultDigits = '0';

  const categories =
    mode === 'income' ? state.categories.income : state.categories.expense;

  const [rawDigits, setRawDigits] = useState(
    editingTx ? String(editingTx.amount) : defaultDigits
  );
  const [selectedCatName, setSelectedCatName] = useState(
    editingTx?.category || categories[0]?.name || (mode === 'income' ? 'Gaji' : 'Makanan')
  );
  const [walletId, setWalletId] = useState(
    editingTx?.walletId || state.wallets[0]?.id || ''
  );
  const [toWalletId, setToWalletId] = useState(
    editingTx?.toWalletId || state.wallets[1]?.id || ''
  );
  const [note, setNote] = useState(
    editingTx ? editingTx.note || editingTx.title || '' : ''
  );
  const [date, setDate] = useState(editingTx?.date || getCurrentIsoDate());

  // Inline custom wallet modal
  const [customWalletOpen, setCustomWalletOpen] = useState(false);
  const [newWalletType, setNewWalletType] = useState<WalletType>('bank');
  const [newWalletName, setNewWalletName] = useState('');
  const [newWalletBalance, setNewWalletBalance] = useState('');

  const handleDigit = useCallback((val: string) => {
    setRawDigits((prev) => {
      const base = prev === '0' ? '' : prev;
      if (base.length + val.length > 11) return prev;
      return base + val;
    });
  }, []);

  const handleBackspace = useCallback(() => {
    setRawDigits((prev) => prev.slice(0, -1) || '0');
  }, []);

  const amountNum = parseInt(rawDigits || '0', 10);
  const effectiveWalletId =
    walletId && state.wallets.some((w) => w.id === walletId)
      ? walletId
      : state.wallets[0]?.id || '';
  const effectiveToWalletId =
    toWalletId && state.wallets.some((w) => w.id === toWalletId)
      ? toWalletId
      : state.wallets[1]?.id || '';
  const fromWallet = state.wallets.find((w) => w.id === effectiveWalletId);
  const toWallet = state.wallets.find((w) => w.id === effectiveToWalletId);
  const missingWallet =
    mode === 'transfer' ? state.wallets.length < 2 : state.wallets.length === 0;
  const isSameWallet =
    mode === 'transfer' &&
    Boolean(effectiveWalletId) &&
    effectiveWalletId === effectiveToWalletId;

  const selectedCategoryObj =
    categories.find((c) => c.name === selectedCatName) || categories[0];

  const handleSave = useCallback(() => {
    if (missingWallet) {
      showToast(
        mode === 'transfer'
          ? 'Minimal diperlukan 2 dompet untuk transfer'
          : 'Tambahkan dompet terlebih dahulu',
        'expense'
      );
      return;
    }
    if (amountNum <= 0) {
      showToast('Masukkan nominal lebih dari Rp 0', 'expense');
      return;
    }
    if (isSameWallet) {
      showToast('Dompet asal dan tujuan tidak boleh sama', 'expense');
      return;
    }
    const payload = {
      type: mode,
      title:
        mode === 'transfer'
          ? `Transfer ke ${toWallet?.shortName || 'Dompet'}`
          : note.trim() || selectedCategoryObj?.name || 'Transaksi',
      amount: amountNum,
      category:
        mode === 'transfer'
          ? 'Transfer'
          : selectedCategoryObj?.name || selectedCatName,
      categoryIcon:
        mode === 'transfer'
          ? 'account_balance'
          : selectedCategoryObj?.icon || 'more_horiz',
      walletId: effectiveWalletId,
      toWalletId: mode === 'transfer' ? effectiveToWalletId : undefined,
      date,
      note: note.trim(),
    };

    if (editingTx) {
      updateTransaction(editingTx.id, payload);
      router.push('/transaksi');
    } else {
      addTransaction(payload);
      router.push('/');
    }
  }, [
    addTransaction,
    amountNum,
    date,
    editingTx,
    effectiveToWalletId,
    effectiveWalletId,
    isSameWallet,
    missingWallet,
    mode,
    note,
    router,
    selectedCatName,
    selectedCategoryObj,
    showToast,
    toWallet,
    updateTransaction,
  ]);

  const handleSwapWallets = () => {
    const tmp = effectiveWalletId;
    setWalletId(effectiveToWalletId);
    setToWalletId(tmp);
  };

  const handleAddCustomWallet = () => {
    const clean = newWalletType === 'cash' ? 'Uang Tunai' : newWalletName.trim();
    if (!clean) return;
    const initBal = parseInt(newWalletBalance.replace(/\D/g, '') || '0', 10) || 0;
    const created = addWallet({
      name: clean,
      type: newWalletType,
      lastDigits: '',
      balance: initBal,
    });
    if (mode === 'transfer' && effectiveWalletId && !effectiveToWalletId) {
      setToWalletId(created.id);
    } else {
      setWalletId(created.id);
    }
    setNewWalletName('');
    setNewWalletBalance('');
    setCustomWalletOpen(false);
  };

  const cardTint =
    mode === 'income'
      ? 'bg-light-income-container/45 dark:bg-dark-income-container/30 text-light-income dark:text-dark-income'
      : mode === 'transfer'
      ? 'bg-light-transfer-container/45 dark:bg-dark-transfer-container/30 text-light-transfer dark:text-dark-transfer'
      : 'bg-light-expense-container/45 dark:bg-dark-expense-container/30 text-light-expense dark:text-dark-expense';

  const cardLabelTone =
    mode === 'income'
      ? 'text-light-on-income-container dark:text-dark-on-income-container'
      : mode === 'transfer'
      ? 'text-light-on-transfer-container dark:text-dark-on-transfer-container'
      : 'text-light-on-expense-container dark:text-dark-on-expense-container';

  return (
    <div className="min-h-[calc(100vh-2rem)] lg:min-h-0 flex flex-col justify-between gap-4">
      <div className="flex flex-col gap-5 px-4 pt-2 lg:px-0 lg:pt-0">
        {/* Contextual Top Header with Segmented Switcher */}
        <header className="flex items-center justify-between gap-2">
          <Link
            href={editingTx ? '/transaksi' : '/'}
            aria-label="Kembali"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0 hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>

          <div className="inline-flex rounded-full bg-light-surface-container dark:bg-dark-surface-container p-1">
            {(
              [
                { id: 'expense', label: 'Pengeluaran', href: '/catat/pengeluaran' },
                { id: 'income', label: 'Pemasukan', href: '/catat/pemasukan' },
                { id: 'transfer', label: 'Transfer', href: '/catat/transfer' },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              const activeBg =
                tab.id === 'income'
                  ? 'bg-light-income dark:bg-dark-income text-light-on-income dark:text-dark-on-income'
                  : tab.id === 'transfer'
                  ? 'bg-light-transfer dark:bg-dark-transfer text-light-on-transfer dark:text-dark-on-transfer'
                  : 'bg-light-expense dark:bg-dark-expense text-light-on-expense dark:text-dark-on-expense';
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? activeBg
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>

          <div className="w-11 shrink-0" aria-hidden="true" />
        </header>

        {/* Nominal Display */}
        <section
          aria-label="Nominal Transaksi"
          className={`p-5 rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center gap-1 ${cardTint}`}
        >
          <span className={`text-xs font-medium ${cardLabelTone}`}>
            {editingTx
              ? 'Edit Nominal'
              : mode === 'income'
              ? 'Nominal Pemasukan'
              : mode === 'transfer'
              ? 'Nominal Transfer'
              : 'Nominal Pengeluaran'}
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-semibold">Rp</span>
            <span className="text-4xl font-bold tracking-tight tabular-nums">
              {amountNum.toLocaleString('id-ID')}
            </span>
          </div>
        </section>

        {/* Category Picker (Expense / Income) OR Wallet Transfer Selectors */}
        {mode === 'transfer' ? (
          <div className="flex flex-col gap-3">
            {state.wallets.length < 2 && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-light-transfer-container/60 dark:bg-dark-transfer-container/40 text-light-on-transfer-container dark:text-dark-on-transfer-container flex items-center justify-between gap-3 text-xs font-medium"
              >
                <span className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Minimal diperlukan 2 dompet untuk transfer.
                </span>
                <button
                  type="button"
                  onClick={() => setCustomWalletOpen(true)}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-transfer dark:bg-dark-transfer text-light-on-transfer dark:text-dark-on-transfer text-xs font-semibold whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah
                </button>
              </div>
            )}

            <div className="relative grid grid-cols-2 gap-3 items-stretch">
              <div className="p-3.5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
                <label
                  htmlFor="from-wallet"
                  className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Dari Dompet
                </label>
                <select
                  id="from-wallet"
                  value={effectiveWalletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  disabled={state.wallets.length === 0}
                  className="bg-transparent text-sm font-semibold text-light-on-surface dark:text-dark-on-surface focus:outline-none cursor-pointer disabled:opacity-50"
                >
                  {state.wallets.length === 0 ? (
                    <option value="">Belum ada</option>
                  ) : (
                    state.wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.shortName}
                      </option>
                    ))
                  )}
                </select>
                <span className="text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Saldo: {formatRupiah(fromWallet?.balance ?? 0)}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
                <label
                  htmlFor="to-wallet"
                  className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Ke Dompet
                </label>
                <select
                  id="to-wallet"
                  value={effectiveToWalletId}
                  onChange={(e) => setToWalletId(e.target.value)}
                  disabled={state.wallets.length === 0}
                  className="bg-transparent text-sm font-semibold text-light-on-surface dark:text-dark-on-surface focus:outline-none cursor-pointer disabled:opacity-50"
                >
                  {state.wallets.length < 2 ? (
                    <option value="">Belum ada</option>
                  ) : (
                    state.wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.shortName}
                      </option>
                    ))
                  )}
                </select>
                <span className="text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Saldo: {formatRupiah(toWallet?.balance ?? 0)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleSwapWallets}
                disabled={state.wallets.length < 2}
                aria-label="Tukar dompet asal dan tujuan"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-light-transfer dark:bg-dark-transfer text-light-on-transfer dark:text-dark-on-transfer flex items-center justify-center shadow-sm active:scale-95 transition-transform disabled:opacity-40"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            {isSameWallet && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container flex items-center gap-2 text-xs font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                Dompet asal dan tujuan tidak boleh sama.
              </div>
            )}

            <section className="p-4 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Rute Transfer
                </span>
                <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {fromWallet?.shortName || '—'} → {toWallet?.shortName || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Tanggal
                </span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-transparent text-right font-medium text-light-on-surface dark:text-dark-on-surface focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant text-light-transfer dark:text-dark-transfer">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>Tidak dihitung sebagai pemasukan atau pengeluaran</span>
              </div>
            </section>

            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Catatan transfer (opsional)..."
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Categories */}
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {mode === 'income' ? 'Kategori & Sumber' : 'Kategori'}
                </h2>
                <Link
                  href="/pengaturan/kategori"
                  className="text-xs font-medium text-light-primary dark:text-dark-primary hover:underline"
                >
                  Atur
                </Link>
              </div>
              <div
                className={`grid gap-2 ${
                  mode === 'income' ? 'grid-cols-3' : 'grid-cols-4'
                }`}
              >
                {categories.map((cat) => {
                  const active = selectedCatName === cat.name;
                  const activeCls =
                    mode === 'income'
                      ? 'bg-light-income-container dark:bg-dark-income-container text-light-on-income-container dark:text-dark-on-income-container border-light-income dark:border-dark-income'
                      : 'bg-light-expense-container dark:bg-dark-expense-container text-light-on-expense-container dark:text-dark-on-expense-container border-light-expense dark:border-dark-expense';
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCatName(cat.name)}
                      className={`flex ${
                        mode === 'income'
                          ? 'flex-row py-2.5 px-2 gap-1.5'
                          : 'flex-col py-2.5 px-1.5 gap-1'
                      } items-center justify-center rounded-xl border text-xs font-medium transition-colors min-h-[44px] ${
                        active
                          ? activeCls
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                      }`}
                    >
                      <AppIcon name={cat.icon} className="w-[18px] h-[18px] shrink-0" />
                      <span className="truncate max-w-full">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Wallet Chips + Date + Note */}
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {mode === 'income' ? 'Dompet Tujuan' : 'Sumber Uang'}
                </span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  aria-label="Tanggal transaksi"
                  className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant bg-transparent focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {state.wallets.map((w) => {
                  const active = effectiveWalletId === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setWalletId(w.id)}
                      className={`shrink-0 py-2 px-3.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-semibold'
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {w.shortName}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setCustomWalletOpen(true)}
                  className="shrink-0 inline-flex items-center gap-1 py-2 px-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-dashed border-light-outline dark:border-dark-outline text-light-primary dark:text-dark-primary text-xs font-medium whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Bank / E-Wallet / Tunai
                </button>
              </div>

              {state.wallets.length === 0 && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  <AlertCircle className="w-4 h-4 text-light-emergency dark:text-dark-emergency shrink-0" />
                  Belum ada dompet. Tambahkan bank, e-wallet, atau tunai terlebih dahulu.
                </div>
              )}

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  mode === 'income'
                    ? 'Sumber / Catatan (opsional)...'
                    : 'Tambah catatan (opsional)...'
                }
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant"
              />
            </section>
          </div>
        )}
      </div>

      {/* Numeric Keypad & Primary Submit */}
      <NumericKeypad
        onDigit={handleDigit}
        onBackspace={handleBackspace}
        onSubmit={handleSave}
        submitDisabled={missingWallet || isSameWallet || amountNum <= 0}
        submitTone={mode === 'transfer' ? 'transfer' : 'primary'}
        submitLabel={
          editingTx
            ? 'Simpan Perubahan'
            : mode === 'income'
            ? 'Simpan Pemasukan'
            : mode === 'transfer'
            ? 'Konfirmasi Transfer'
            : 'Simpan Pengeluaran'
        }
      />

      {/* Add Custom Wallet Sheet */}
      <ModalSheet
        open={customWalletOpen}
        onClose={() => setCustomWalletOpen(false)}
        title="Tambah Dompet Baru"
      >
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container p-1">
            {(
              [
                { id: 'bank', label: 'Bank' },
                { id: 'ewallet', label: 'E-Wallet' },
                { id: 'cash', label: 'Tunai' },
              ] as const
            ).map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setNewWalletType(k.id)}
                className={`py-2 rounded-full text-xs font-medium transition-colors ${
                  newWalletType === k.id
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>
          {newWalletType === 'cash' ? (
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
              Nama dompet otomatis disimpan sebagai <strong>Uang Tunai</strong>.
            </p>
          ) : (
            <input
              type="text"
              value={newWalletName}
              onChange={(e) => setNewWalletName(e.target.value)}
              placeholder={
                newWalletType === 'ewallet'
                  ? 'Nama E-Wallet'
                  : 'Nama Bank'
              }
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
            />
          )}
          <input
            type="number"
            inputMode="numeric"
            value={newWalletBalance}
            onChange={(e) => setNewWalletBalance(e.target.value)}
            placeholder="Saldo awal (Rp, opsional)"
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums text-light-on-surface dark:text-dark-on-surface"
          />
          <button
            type="button"
            onClick={handleAddCustomWallet}
            className="w-full min-h-[48px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
          >
            Tambahkan &amp; Pilih
          </button>
        </div>
      </ModalSheet>
    </div>
  );
}

export function TransactionEntryView({ mode }: { mode: TransactionType }) {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-light-on-surface-variant">Memuat formulir...</div>}>
      <EntryFormInner mode={mode} />
    </Suspense>
  );
}
