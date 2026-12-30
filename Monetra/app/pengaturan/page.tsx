'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Pencil,
  Moon,
  Sun,
  Banknote,
  Wallet,
  LayoutGrid,
  CloudUpload,
  CloudDownload,
  CheckCircle2,
  Fingerprint,
  Lock,
  ChevronRight,
  Camera,
  RotateCcw,
} from 'lucide-react';
import { useFinance } from '@/components/finance-provider';
import { ModalSheet } from '@/components/modal-sheet';
import { getInitials } from '@/lib/format';
import { SecuritySettings } from '@/lib/types';

export default function PengaturanPage() {
  const {
    state,
    toggleTheme,
    updateProfile,
    updateSecurity,
    lockApp,
    exportBackupJson,
    importBackupJson,
    resetDemoData,
    showToast,
  } = useFinance();

  const isDark = state.theme === 'dark';

  // Edit Profile Modal state
  const [profileOpen, setProfileOpen] = useState(false);
  const [draftName, setDraftName] = useState(state.profile.name);
  const [draftPhoto, setDraftPhoto] = useState<string | null>(
    state.profile.photoDataUrl
  );
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Security Modal state
  const [securityOpen, setSecurityOpen] = useState(false);
  const [draftSecurity, setDraftSecurity] = useState<SecuritySettings>(
    state.security
  );
  const [pinError, setPinError] = useState('');

  // Reset confirmation Modal state
  const [resetOpen, setResetOpen] = useState(false);

  // Backup import file ref
  const importInputRef = useRef<HTMLInputElement>(null);

  const securityStatus = (() => {
    if (state.security.bio && state.security.pin) {
      return {
        label: 'Aktif',
        cls: 'text-light-income dark:text-dark-income',
      };
    }
    if (state.security.bio || state.security.pin) {
      return {
        label: state.security.bio ? 'Biometrik' : 'PIN Aktif',
        cls: 'text-light-income dark:text-dark-income',
      };
    }
    return {
      label: 'Nonaktif',
      cls: 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
    };
  })();

  function openEditProfile() {
    setDraftName(state.profile.name);
    setDraftPhoto(state.profile.photoDataUrl);
    setProfileOpen(true);
  }

  function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran foto maksimal 2 MB', 'expense');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        setDraftPhoto(result);
      }
    };
    reader.readAsDataURL(file);
  }

  function clearDraftPhoto() {
    setDraftPhoto(null);
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const clean = draftName.trim();
    if (!clean) {
      showToast('Nama lengkap tidak boleh kosong', 'expense');
      return;
    }
    updateProfile(clean, draftPhoto);
    setProfileOpen(false);
  }

  function openSecuritySheet() {
    setDraftSecurity({ ...state.security });
    setPinError('');
    setSecurityOpen(true);
  }

  function handleSaveSecurity(e: React.FormEvent) {
    e.preventDefault();
    const cleanPin = draftSecurity.pinCode.replace(/\D/g, '');
    if (draftSecurity.pin && cleanPin.length !== 6) {
      setPinError('PIN harus tepat 6 digit angka.');
      return;
    }
    updateSecurity({
      bio: draftSecurity.bio,
      pin: draftSecurity.pin,
      pinCode: draftSecurity.pin ? cleanPin : state.security.pinCode || '123456',
    });
    setSecurityOpen(false);
  }

  function handleExportBackup() {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `monetra-backup-2026-12-28.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('File cadangan JSON berhasil diunduh', 'income');
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result;
      if (typeof content === 'string') {
        importBackupJson(content);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleConfirmReset() {
    resetDemoData();
    setResetOpen(false);
  }

  return (
    <div className="w-full max-w-[780px] mx-auto px-4 md:px-6 lg:px-8 pt-4 pb-12 flex flex-col gap-6">
      {/* Header */}
      <header className="flex items-center gap-3 py-1">
        <Link
          href="/"
          aria-label="Kembali ke Beranda"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex flex-col min-w-0">
          <h1 className="text-[22px] lg:text-[26px] leading-tight font-bold tracking-[-0.02em] text-light-on-surface dark:text-dark-on-surface truncate">
            Pengaturan
          </h1>
          <p className="hidden sm:block text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Kelola profil, tampilan, cadangan data, dan keamanan aplikasi.
          </p>
        </div>
      </header>

      {/* Profil Pengguna */}
      <section
        aria-label="Profil Pengguna"
        className="p-4 md:p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center font-bold text-lg shrink-0 overflow-hidden">
            {state.profile.photoDataUrl ? (
              <img
                src={state.profile.photoDataUrl}
                alt={`Foto profil ${state.profile.name}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{getInitials(state.profile.name)}</span>
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[15px] md:text-base font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
              {state.profile.name}
            </span>
            <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              Penyimpanan Lokal • {state.wallets.length} Dompet Aktif
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={openEditProfile}
          aria-label="Edit foto profil dan nama"
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3 sm:px-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors shrink-0 whitespace-nowrap text-[13px] font-semibold"
        >
          <Pencil className="w-4 h-4" />
          <span className="hidden sm:inline">Edit Profil</span>
        </button>
      </section>

      {/* Preferensi Tampilan & Mata Uang */}
      <section aria-label="Preferensi Tampilan" className="flex flex-col gap-2">
        <h2 className="text-[12px] font-semibold tracking-[0.04em] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Tampilan &amp; Mata Uang
        </h2>
        <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <li className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {isDark ? (
                <Sun className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
              ) : (
                <Moon className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
              )}
              <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                Mode Gelap (Dark Mode)
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              aria-label="Aktifkan mode gelap"
              onClick={toggleTheme}
              className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                isDark
                  ? 'bg-light-primary dark:bg-dark-primary'
                  : 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full bg-light-surface-container-lowest dark:bg-dark-on-primary shadow-sm transition-transform ${
                  isDark ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </li>
          <li className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Banknote className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
              <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                Mata Uang Utama
              </span>
            </div>
            <span className="text-[13px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
              IDR (Rp)
            </span>
          </li>
        </ul>
      </section>

      {/* Data & Keamanan */}
      <section
        aria-label="Pengaturan Data dan Keamanan"
        className="flex flex-col gap-2"
      >
        <h2 className="text-[12px] font-semibold tracking-[0.04em] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Data &amp; Keamanan
        </h2>
        <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <li>
            <Link
              href="/dompet"
              className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Wallet className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
                <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Kelola Dompet
                </span>
              </div>
              <ChevronRight className="w-[18px] h-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
            </Link>
          </li>

          <li>
            <Link
              href="/pengaturan/kategori"
              className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <LayoutGrid className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
                <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Pengaturan Kategori
                </span>
              </div>
              <ChevronRight className="w-[18px] h-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
            </Link>
          </li>

          <li className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <CheckCircle2 className="w-5 h-5 text-light-income dark:text-dark-income shrink-0 mt-0.5 sm:mt-0" />
              <div className="flex flex-col min-w-0">
                <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Backup &amp; Sinkronisasi
                </span>
                <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  Terakhir dicadangkan: {state.lastBackupAt}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors text-[12px] font-semibold whitespace-nowrap shrink-0"
              >
                <CloudDownload className="w-3.5 h-3.5" />
                <span>Ekspor JSON</span>
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors text-[12px] font-semibold whitespace-nowrap shrink-0"
              >
                <CloudUpload className="w-3.5 h-3.5" />
                <span>Impor JSON</span>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
                aria-label="Impor file cadangan JSON"
              />
            </div>
          </li>

          <li>
            <button
              type="button"
              onClick={openSecuritySheet}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Fingerprint className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
                <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Kunci Biometrik &amp; PIN
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className={`text-[12px] font-semibold whitespace-nowrap ${securityStatus.cls}`}
                >
                  {securityStatus.label}
                </span>
                <ChevronRight className="w-[18px] h-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant" />
              </div>
            </button>
          </li>

          <li>
            <button
              type="button"
              onClick={lockApp}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Lock className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                    Kunci Aplikasi Sekarang
                  </span>
                  <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Tampilkan layar verifikasi PIN 6-digit
                  </span>
                </div>
              </div>
              <ChevronRight className="w-[18px] h-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
            </button>
          </li>
        </ul>
      </section>

      {/* Reset Semua Data */}
      <section className="pt-1 flex justify-center sm:justify-start">
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full text-[13px] font-semibold text-light-expense dark:text-dark-expense hover:bg-light-expense-container/60 dark:hover:bg-dark-expense-container/40 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Semua Data ke 0</span>
        </button>
      </section>

      {/* Modal Edit Profil */}
      <ModalSheet
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Edit Profil"
      >
        <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center font-bold text-xl shrink-0 overflow-hidden">
              {draftPhoto ? (
                <img
                  src={draftPhoto}
                  alt="Pratinjau foto profil"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{getInitials(draftName || state.profile.name)}</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[12px] font-semibold hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
              >
                <Camera className="w-4 h-4" />
                <span>Pilih Foto</span>
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
              {draftPhoto && (
                <button
                  type="button"
                  onClick={clearDraftPhoto}
                  className="min-h-[40px] px-3 rounded-full text-light-expense dark:text-dark-expense text-[12px] font-semibold hover:bg-light-expense-container/50 dark:hover:bg-dark-expense-container/40 transition-colors whitespace-nowrap"
                >
                  Hapus Foto
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="edit-profile-name"
              className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Nama Lengkap
            </label>
            <input
              id="edit-profile-name"
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              maxLength={48}
              className="w-full min-h-[44px] px-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-[14px] focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-semibold hover:opacity-95 transition-opacity"
          >
            Simpan Perubahan
          </button>
        </form>
      </ModalSheet>

      {/* Modal Keamanan Aplikasi */}
      <ModalSheet
        open={securityOpen}
        onClose={() => setSecurityOpen(false)}
        title="Keamanan Aplikasi"
      >
        <form onSubmit={handleSaveSecurity} className="flex flex-col gap-4">
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Kunci Biometrik
                </span>
                <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Face ID atau Sidik Jari
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draftSecurity.bio}
                aria-label="Aktifkan kunci biometrik"
                onClick={() =>
                  setDraftSecurity((prev) => ({ ...prev, bio: !prev.bio }))
                }
                className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                  draftSecurity.bio
                    ? 'bg-light-primary dark:bg-dark-primary'
                    : 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-light-surface-container-lowest dark:bg-dark-on-primary shadow-sm transition-transform ${
                    draftSecurity.bio ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Kunci PIN 6-Digit
                </span>
                <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Wajib saat membuka aplikasi
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draftSecurity.pin}
                aria-label="Aktifkan kunci PIN 6 digit"
                onClick={() => {
                  setDraftSecurity((prev) => ({ ...prev, pin: !prev.pin }));
                  setPinError('');
                }}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                  draftSecurity.pin
                    ? 'bg-light-primary dark:bg-dark-primary'
                    : 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-light-surface-container-lowest dark:bg-dark-on-primary shadow-sm transition-transform ${
                    draftSecurity.pin ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {draftSecurity.pin && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pin-code-input"
                className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Ubah PIN (6 Digit Angka)
              </label>
              <input
                id="pin-code-input"
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={draftSecurity.pinCode}
                onChange={(e) => {
                  setDraftSecurity((prev) => ({
                    ...prev,
                    pinCode: e.target.value.replace(/\D/g, '').slice(0, 6),
                  }));
                  if (pinError) setPinError('');
                }}
                placeholder="Masukkan 6 digit PIN"
                className="w-full min-h-[44px] px-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-[15px] tracking-[0.25em] tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
              {pinError && (
                <p className="text-[12px] font-medium text-light-expense dark:text-dark-expense">
                  {pinError}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-semibold hover:opacity-95 transition-opacity"
          >
            Simpan Keamanan
          </button>
        </form>
      </ModalSheet>

      {/* Modal Konfirmasi Reset Semua Data */}
      <ModalSheet
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset Semua Data ke 0"
      >
        <div className="flex flex-col gap-4">
          <p className="text-[14px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Semua dompet, transaksi, tabungan, dana darurat, dan kategori
            kustom akan dihapus dan dikembalikan ke kondisi awal (0).
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setResetOpen(false)}
              className="min-h-[46px] rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[14px] font-semibold hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="min-h-[46px] rounded-full bg-light-expense dark:bg-dark-expense text-light-on-expense dark:text-dark-on-expense text-[14px] font-semibold hover:opacity-95 transition-opacity"
            >
              Reset ke 0
            </button>
          </div>
        </div>
      </ModalSheet>
    </div>
  );
}
