// components/Toaster.tsx
'use client';

import { useEffect, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

// Global event bus
const listeners: Set<(t: Toast) => void> = new Set();

export function showToast(message: string, type: ToastType = 'info') {
  const toast: Toast = { id: crypto.randomUUID(), message, type };
  listeners.forEach((l) => l(toast));
}

const ICONS: Record<ToastType, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
};

const COLORS: Record<ToastType, string> = {
  success: 'border-l-[3px] border-emerald-500',
  error:   'border-l-[3px] border-red-500',
  info:    'border-l-[3px] border-cyan-500',
  warning: 'border-l-[3px] border-amber-500',
};

const TEXT_COLORS: Record<ToastType, string> = {
  success: 'text-emerald-600 dark:text-emerald-400',
  error:   'text-red-600 dark:text-red-400',
  info:    'text-cyan-600 dark:text-cyan-400',
  warning: 'text-amber-600 dark:text-amber-400',
};

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const handler = (t: Toast) => {
      setToasts((prev) => [...prev, t]);
      setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== t.id)), 4000);
    };
    listeners.add(handler);
    return () => { listeners.delete(handler); };
  }, []);

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`
            animate-slide-up pointer-events-auto
            flex items-center gap-3 px-4 py-3 rounded-xl
            bg-[var(--surface)] shadow-xl
            border border-[var(--border2)] ${COLORS[t.type]}
            max-w-sm text-sm font-medium text-[var(--text)]
          `}
        >
          <span className={`font-bold text-base leading-none ${TEXT_COLORS[t.type]}`}>
            {ICONS[t.type]}
          </span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
