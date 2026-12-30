'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Fingerprint, Delete, LockOpen } from 'lucide-react';
import { useFinance } from '@/components/finance-provider';

export function PinLockView({ mode = 'page' }: { mode?: 'page' | 'overlay' }) {
  const router = useRouter();
  const { state, unlockApp, showToast } = useFinance();
  const [entered, setEntered] = useState('');
  const [isError, setIsError] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const activePin = state.security.pinCode || '123456';

  const handleSuccess = useCallback(
    (msg: string) => {
      setUnlocked(true);
      showToast(msg, 'income');
      setTimeout(() => {
        unlockApp();
        if (mode === 'page') {
          router.push('/');
        }
      }, 450);
    },
    [mode, router, showToast, unlockApp]
  );

  const enterDigit = useCallback(
    (d: string) => {
      if (unlocked || entered.length >= 6) return;
      setIsError(false);
      const next = entered + d;
      setEntered(next);
      if (next.length === 6) {
        if (next === activePin) {
          handleSuccess('PIN benar, membuka MONETRA...');
        } else {
          setIsError(true);
          setTimeout(() => {
            setEntered('');
            setIsError(false);
          }, 650);
        }
      }
    },
    [activePin, entered, handleSuccess, unlocked]
  );

  const removeDigit = useCallback(() => {
    if (unlocked || entered.length === 0) return;
    setIsError(false);
    setEntered((prev) => prev.slice(0, -1));
  }, [entered.length, unlocked]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        enterDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        removeDigit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enterDigit, removeDigit]);

  const handleBiometric = () => {
    if (!state.security.bio || unlocked) return;
    setEntered('000000');
    handleSuccess('Biometrik terverifikasi');
  };

  return (
    <div className="min-h-screen w-full bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background flex items-center justify-center p-4">
      <div className="w-full max-w-[390px] sm:rounded-3xl sm:bg-light-surface-container-lowest sm:dark:bg-dark-surface-container-low sm:border sm:border-light-outline-variant sm:dark:border-dark-outline-variant px-6 py-10 flex flex-col justify-between gap-10">
        {/* Logo & Heading */}
        <div className="flex flex-col items-center gap-5 text-center pt-4">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-white flex items-center justify-center">
            <img
              src="/images/monetra-logo.jpg"
              alt="Logo MONETRA"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
              MONETRA Terkunci
            </h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Masukkan 6 digit PIN untuk membuka aplikasi
            </p>
          </div>

          {/* 6-Digit PIN Dots */}
          <div className="flex flex-col items-center gap-3 pt-2">
            <div
              className="flex items-center gap-4"
              role="status"
              aria-label={`Input PIN ${entered.length} dari 6 digit`}
            >
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const filled = idx < entered.length;
                return (
                  <span
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full border-2 transition-colors ${
                      isError
                        ? 'bg-light-expense dark:bg-dark-expense border-light-expense dark:border-dark-expense'
                        : unlocked
                        ? 'bg-light-income dark:bg-dark-income border-light-income dark:border-dark-income'
                        : filled
                        ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary'
                        : 'border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  />
                );
              })}
            </div>
            {isError && (
              <p className="text-xs font-medium text-light-expense dark:text-dark-expense">
                PIN salah. Silakan coba lagi.
              </p>
            )}
            {unlocked && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-light-income dark:text-dark-income">
                <LockOpen className="w-4 h-4" />
                Membuka Beranda...
              </span>
            )}
          </div>
        </div>

        {/* Numeric Keypad */}
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => enterDigit(digit)}
                className="h-16 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-bold text-2xl tabular-nums text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.97] transition-all"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={handleBiometric}
              disabled={!state.security.bio}
              aria-label="Buka dengan Biometrik"
              className={`h-16 rounded-2xl flex items-center justify-center transition-all ${
                state.security.bio
                  ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary hover:opacity-90 active:scale-[0.97]'
                  : 'opacity-0 pointer-events-none'
              }`}
            >
              <Fingerprint className="w-7 h-7" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={() => enterDigit('0')}
              className="h-16 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-bold text-2xl tabular-nums text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.97] transition-all"
            >
              0
            </button>

            <button
              type="button"
              onClick={removeDigit}
              aria-label="Hapus digit"
              className="h-16 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center hover:opacity-90 active:scale-[0.97] transition-all"
            >
              <Delete className="w-6 h-6" strokeWidth={1.8} />
            </button>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => showToast(`PIN aktif saat ini: ${activePin}`)}
              className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
            >
              Lupa PIN?
            </button>
            <button
              type="button"
              onClick={() => {
                unlockApp();
                router.push('/');
              }}
              className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Masuk Demo →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
