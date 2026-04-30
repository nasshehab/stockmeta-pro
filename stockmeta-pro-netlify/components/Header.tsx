// components/Header.tsx
'use client';

import { useAppStore } from '@/lib/store';
import { useTranslation } from '@/lib/useTranslation';

interface HeaderProps {
  onGuide: () => void;
}

export function Header({ onGuide }: HeaderProps) {
  const { t } = useTranslation();
  const lang = useAppStore((s) => s.lang);
  const theme = useAppStore((s) => s.theme);
  const setLang = useAppStore((s) => s.setLang);
  const setTheme = useAppStore((s) => s.setTheme);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  }

  return (
    <header
      className="
        sticky top-0 z-50 flex items-center gap-3 px-5 h-14
        bg-[var(--surface)] border-b border-[var(--border)]
        glass shadow-sm
      "
    >
      {/* Logo */}
      <div className="flex items-center gap-2 font-extrabold text-lg tracking-tight text-[var(--accent)]">
        <span
          className="
            w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black
            text-white bg-gradient-to-br from-cyan-500 to-cyan-700 select-none
          "
        >
          S
        </span>
        StockMeta{' '}
        <span className="text-[var(--text2)] font-light">Pro</span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Language switcher */}
        <div className="flex rounded-lg overflow-hidden border border-[var(--border2)]">
          <button
            onClick={() => setLang('en')}
            className={`px-3 py-1 text-xs font-bold transition-colors ${
              lang === 'en'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--surface)] text-[var(--text2)] hover:bg-[var(--bg3)]'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setLang('bn')}
            className={`px-3 py-1 text-xs font-bold transition-colors ${
              lang === 'bn'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--surface)] text-[var(--text2)] hover:bg-[var(--bg3)]'
            }`}
            style={{ fontFamily: 'var(--font-bengali), sans-serif' }}
          >
            বাংলা
          </button>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="
            w-8 h-8 rounded-lg flex items-center justify-center text-base
            border border-[var(--border2)] bg-[var(--surface)]
            hover:bg-[var(--bg3)] transition-colors
          "
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* Guide */}
        <button
          onClick={onGuide}
          className="
            flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
            border border-[var(--border2)] bg-[var(--surface)] text-[var(--text2)]
            hover:bg-[var(--bg3)] transition-colors
          "
        >
          📖 {t('guide')}
        </button>
      </div>
    </header>
  );
}
