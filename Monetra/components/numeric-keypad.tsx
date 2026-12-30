'use client';

import React, { useEffect } from 'react';
import { Delete } from 'lucide-react';

interface NumericKeypadProps {
  onDigit: (value: string) => void;
  onBackspace: () => void;
  onSubmit?: () => void;
  submitLabel: string;
  submitDisabled?: boolean;
  submitTone?: 'primary' | 'income' | 'expense' | 'transfer';
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'];

export function NumericKeypad({
  onDigit,
  onBackspace,
  onSubmit,
  submitLabel,
  submitDisabled = false,
  submitTone = 'primary',
}: NumericKeypadProps) {
  // Support desktop keyboard input when not focused on a text input
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        onDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        onBackspace();
      } else if (e.key === 'Enter' && onSubmit && !submitDisabled) {
        e.preventDefault();
        onSubmit();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onDigit, onBackspace, onSubmit, submitDisabled]);

  const submitClass =
    submitTone === 'income'
      ? 'bg-light-income dark:bg-dark-income text-light-on-income dark:text-dark-on-income'
      : submitTone === 'expense'
      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
      : submitTone === 'transfer'
      ? 'bg-light-transfer dark:bg-dark-transfer text-light-on-transfer dark:text-dark-on-transfer'
      : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary';

  return (
    <section
      aria-label="Keypad Numerik"
      className="px-4 pt-3 pb-5 rounded-t-2xl lg:rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border-t lg:border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
    >
      <div className="grid grid-cols-3 gap-2">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onDigit(key)}
            className="h-12 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-semibold text-lg tabular-nums border border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-[0.97] transition-all"
          >
            {key}
          </button>
        ))}
        <button
          type="button"
          onClick={onBackspace}
          aria-label="Hapus digit"
          className="h-12 rounded-xl bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface flex items-center justify-center hover:opacity-90 active:scale-[0.97] transition-all"
        >
          <Delete className="w-5 h-5" />
        </button>
      </div>

      <button
        type="button"
        disabled={submitDisabled}
        onClick={onSubmit}
        className={`w-full min-h-[48px] px-6 py-3 rounded-full font-semibold text-sm transition-all active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed ${submitClass}`}
      >
        {submitLabel}
      </button>
    </section>
  );
}
