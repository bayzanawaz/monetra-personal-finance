'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Trash2, ArrowRight, Wallet as WalletIcon } from 'lucide-react';
import { useFinance } from '@/components/finance-provider';
import { formatRupiah } from '@/lib/format';
import { AppIcon } from '@/lib/icons';
import { Wallet, WalletType } from '@/lib/types';
import { AllocationTabs } from '@/components/allocation-tabs';
import { ModalSheet } from '@/components/modal-sheet';

export default function WalletsPage() {
  const {
    state,
    isBalanceHidden,
    totalWalletBalance,
    totalAssets,
    addWallet,
    updateWallet,
    deleteWallet,
  } = useFinance();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
  const [sourceType, setSourceType] = useState<WalletType>('bank');
  const [name, setName] = useState('');
  const [digits, setDigits] = useState('');
  const [balance, setBalance] = useState('');

  const openAdd = () => {
    setEditingWallet(null);
    setSourceType('bank');
    setName('');
    setDigits('');
    setBalance('');
    setSheetOpen(true);
  };

  const openEdit = (w: Wallet) => {
    setEditingWallet(w);
    setSourceType(w.type);
    setName(w.name);
    setDigits(w.lastDigits);
    setBalance(String(w.balance));
    setSheetOpen(true);
  };

  const handleSubmit = () => {
    const isCash = sourceType === 'cash';
    const cleanName = isCash ? 'Uang Tunai' : name.trim();
    if (!cleanName) return;
    const numericBalance = parseInt(balance.replace(/\D/g, '') || '0', 10) || 0;
    const cleanDigits = isCash ? '' : digits;
    if (editingWallet) {
      updateWallet(editingWallet.id, {
        name: cleanName,
        type: sourceType,
        lastDigits: cleanDigits,
        balance: numericBalance,
      });
    } else {
      addWallet({
        name: cleanName,
        type: sourceType,
        lastDigits: cleanDigits,
        balance: numericBalance,
      });
    }
    setSheetOpen(false);
  };

  const handleDelete = () => {
    if (!editingWallet) return;
    if (deleteWallet(editingWallet.id)) {
      setSheetOpen(false);
    }
  };

  const toneBadge: Record<string, string> = {
    transfer:
      'bg-light-transfer-container dark:bg-dark-transfer-container text-light-on-transfer-container dark:text-dark-on-transfer-container',
    savings:
      'bg-light-savings-container dark:bg-dark-savings-container text-light-on-savings-container dark:text-dark-on-savings-container',
    income:
      'bg-light-income-container dark:bg-dark-income-container text-light-on-income-container dark:text-dark-on-income-container',
    emergency:
      'bg-light-emergency-container dark:bg-dark-emergency-container text-light-on-emergency-container dark:text-dark-on-emergency-container',
  };

  const typeLabel = (t: WalletType) =>
    t === 'ewallet' ? 'E-Wallet' : t === 'cash' ? 'Dompet Fisik' : 'Bank';

  return (
    <div className="flex flex-col gap-6 pb-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
          Dompet &amp; Alokasi
        </h1>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah
        </button>
      </header>

      <AllocationTabs />

      {/* Total Saldo Dompet */}
      <section className="p-6 rounded-2xl bg-light-primary-container dark:bg-dark-surface-container-high text-light-on-primary dark:text-dark-on-surface flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-light-on-primary-container dark:text-dark-on-surface-variant">
            Saldo Siap Pakai ({state.wallets.length} Dompet)
          </span>
          <span className="text-3xl font-bold tracking-tight tabular-nums">
            {formatRupiah(totalWalletBalance, isBalanceHidden)}
          </span>
          <span className="text-xs text-light-on-primary-container/90 dark:text-dark-on-surface-variant tabular-nums">
            Total Aset (termasuk Tabungan &amp; Darurat):{' '}
            <strong className="font-semibold text-white dark:text-dark-on-surface">
              {formatRupiah(totalAssets, isBalanceHidden)}
            </strong>
          </span>
        </div>
        <Link
          href="/catat/transfer"
          className="px-4 py-2.5 rounded-full bg-light-transfer dark:bg-dark-transfer text-light-on-transfer dark:text-dark-on-transfer text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          Transfer
        </Link>
      </section>

      {/* Daftar Dompet */}
      <section aria-label="Daftar Rekening dan Dompet">
        {state.wallets.length === 0 ? (
          <div className="p-10 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center text-center gap-3">
            <span className="w-12 h-12 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center">
              <WalletIcon className="w-6 h-6" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Belum ada dompet
              </h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
                Tambahkan rekening bank, e-wallet, atau uang tunai Anda sendiri untuk mulai mencatat keuangan.
              </p>
            </div>
            <button
              type="button"
              onClick={openAdd}
              className="mt-1 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              Tambah Dompet Pertama
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.wallets.map((w) => (
              <article
                key={w.id}
                className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        toneBadge[w.tone] || toneBadge.transfer
                      }`}
                    >
                      <AppIcon name={w.icon} className="w-5 h-5" />
                    </span>
                    <div className="flex flex-col min-w-0">
                      <h2 className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {w.name}
                      </h2>
                      <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {w.lastDigits
                          ? `${typeLabel(w.type)} •••• ${w.lastDigits}`
                          : typeLabel(w.type)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(w)}
                    aria-label={`Edit dompet ${w.shortName}`}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-baseline justify-between gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="text-lg font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    {formatRupiah(w.balance, isBalanceHidden)}
                  </span>
                  <Link
                    href={`/transaksi?wallet=${w.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                  >
                    Riwayat
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Tambah / Edit Dompet Sheet */}
      <ModalSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingWallet ? 'Edit Dompet' : 'Tambah Bank / E-Wallet'}
      >
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container p-1">
            {(
              [
                { id: 'bank', label: 'Bank' },
                { id: 'ewallet', label: 'E-Wallet' },
                { id: 'cash', label: 'Tunai' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSourceType(opt.id)}
                className={`py-2 rounded-full text-xs font-medium transition-colors ${
                  sourceType === opt.id
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {sourceType === 'cash' ? (
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
              Nama dompet otomatis disimpan sebagai <strong>Uang Tunai</strong>.
            </p>
          ) : (
            <>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  sourceType === 'ewallet'
                    ? 'Nama E-Wallet'
                    : 'Nama Bank'
                }
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
              />

              <input
                type="text"
                maxLength={4}
                value={digits}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="4 digit terakhir rekening / HP (opsional)"
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm font-mono text-light-on-surface dark:text-dark-on-surface"
              />
            </>
          )}

          <input
            type="number"
            inputMode="numeric"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            placeholder="Saldo awal (Rp)"
            className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm tabular-nums text-light-on-surface dark:text-dark-on-surface"
          />

          <div className="flex items-center gap-2 pt-1">
            {editingWallet && (
              <button
                type="button"
                onClick={handleDelete}
                aria-label="Hapus dompet"
                className="min-h-[48px] px-4 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container flex items-center justify-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleSubmit}
              className="flex-1 min-h-[48px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
            >
              {editingWallet ? 'Simpan Perubahan' : 'Simpan Sumber Uang'}
            </button>
          </div>
        </div>
      </ModalSheet>
    </div>
  );
}
