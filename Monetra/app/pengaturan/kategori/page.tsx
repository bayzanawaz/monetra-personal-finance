'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  PlusCircle,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useFinance } from '@/components/finance-provider';
import { ModalSheet } from '@/components/modal-sheet';
import { AppIcon, CATEGORY_ICON_OPTIONS } from '@/lib/icons';
import { Category, CategoryGroup } from '@/lib/types';

const TAB_ITEMS: { key: CategoryGroup; label: string; noun: string }[] = [
  { key: 'expense', label: 'Pengeluaran', noun: 'pengeluaran' },
  { key: 'income', label: 'Pemasukan', noun: 'pemasukan' },
];

export default function PengaturanKategoriPage() {
  const { state, addCategory, updateCategory, deleteCategory, showToast } =
    useFinance();

  const [activeTab, setActiveTab] = useState<CategoryGroup>('expense');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string>('restaurant');

  const items = state.categories[activeTab];
  const currentTabMeta =
    TAB_ITEMS.find((t) => t.key === activeTab) ?? TAB_ITEMS[0];

  const badgeCls =
    activeTab === 'expense'
      ? 'bg-light-expense-container dark:bg-dark-expense-container text-light-on-expense-container dark:text-dark-on-expense-container'
      : 'bg-light-income-container dark:bg-dark-income-container text-light-on-income-container dark:text-dark-on-income-container';

  function openAddModal() {
    setEditingId(null);
    setCatName('');
    setSelectedIcon(activeTab === 'income' ? 'work' : 'restaurant');
    setSheetOpen(true);
  }

  function openEditModal(item: Category) {
    setEditingId(item.id);
    setCatName(item.name);
    setSelectedIcon(item.icon);
    setSheetOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const clean = catName.trim();
    if (!clean) {
      showToast('Nama kategori tidak boleh kosong', 'expense');
      return;
    }
    if (editingId) {
      updateCategory(activeTab, editingId, clean, selectedIcon);
    } else {
      addCategory(activeTab, clean, selectedIcon);
    }
    setSheetOpen(false);
  }

  return (
    <div className="w-full max-w-[780px] mx-auto px-4 md:px-6 lg:px-8 pt-4 pb-12 flex flex-col gap-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3 py-1">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/pengaturan"
            aria-label="Kembali ke Pengaturan"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-[22px] lg:text-[26px] leading-tight font-bold tracking-[-0.02em] text-light-on-surface dark:text-dark-on-surface truncate">
            Pengaturan Kategori
          </h1>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          aria-label="Tambah kategori baru"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      {/* Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Jenis Kategori"
        className="grid grid-cols-2 gap-1 p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
      >
        {TAB_ITEMS.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={`min-h-[40px] px-3 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Ringkasan & Aksi Tambah */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {items.length} kategori {currentTabMeta.noun} aktif
        </span>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 min-h-[36px] text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Tambah Baru</span>
        </button>
      </div>

      {/* Daftar Kategori */}
      <section aria-label="Daftar Kategori">
        <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          {items.map((item) => (
            <li
              key={item.id}
              className="px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-10 h-10 rounded-xl ${badgeCls} flex items-center justify-center shrink-0`}
                >
                  <AppIcon name={item.icon} className="w-5 h-5" />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                    {item.name}
                  </span>
                  <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.isDefault ? 'Kategori bawaan' : 'Kategori kustom'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  aria-label={`Edit ${item.name}`}
                  className="w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors flex items-center justify-center"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                {item.name !== 'Lainnya' && (
                  <button
                    type="button"
                    onClick={() => deleteCategory(activeTab, item.id)}
                    aria-label={`Hapus ${item.name}`}
                    className="w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-expense dark:text-dark-expense hover:bg-light-expense-container dark:hover:bg-dark-expense-container transition-colors flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Modal Tambah / Edit Kategori */}
      <ModalSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={
          editingId ? 'Edit Kategori' : `Tambah Kategori ${currentTabMeta.label}`
        }
      >
        <form onSubmit={handleSave} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="cat-name-input"
              className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Nama Kategori
            </label>
            <input
              id="cat-name-input"
              type="text"
              maxLength={24}
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Nama kategori"
              className="w-full min-h-[44px] px-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Pilih Ikon
            </span>
            <div className="grid grid-cols-6 gap-2">
              {CATEGORY_ICON_OPTIONS.map((iconKey) => {
                const isSelected = iconKey === selectedIcon;
                return (
                  <button
                    key={iconKey}
                    type="button"
                    onClick={() => setSelectedIcon(iconKey)}
                    aria-label={`Pilih ikon ${iconKey}`}
                    aria-pressed={isSelected}
                    className={`h-11 rounded-xl flex items-center justify-center border transition-colors ${
                      isSelected
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <AppIcon name={iconKey} className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-semibold hover:opacity-95 transition-opacity"
          >
            Simpan Kategori
          </button>
        </form>
      </ModalSheet>
    </div>
  );
}
