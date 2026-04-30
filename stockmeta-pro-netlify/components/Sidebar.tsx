// components/Sidebar.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { useTranslation } from '@/lib/useTranslation';
import { PLATFORMS } from '@/lib/platforms';
import type { PlatformId } from '@/types';

export function Sidebar() {
  const { t } = useTranslation();
  const store = useAppStore();
  const [keyVisible, setKeyVisible] = useState(false);
  const [apiKey, setApiKey] = useState('');

  // Load key from sessionStorage (not persisted to localStorage)
  useEffect(() => {
    setApiKey(sessionStorage.getItem('smp_apikey') ?? '');
  }, []);

  function handleKeyChange(val: string) {
    setApiKey(val);
    sessionStorage.setItem('smp_apikey', val);
  }

  const keyOk = apiKey.trim().length > 10;

  return (
    <aside className="flex flex-col gap-4">
      {/* API Settings */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <h3 className="text-[11px] font-bold uppercase tracking-widest text-[var(--text3)] mb-3 flex items-center gap-2">
          🔑 {t('apiSettings')}
        </h3>

        {/* Provider */}
        <div className="mb-3">
          <label className="block text-xs font-semibold text-[var(--text2)] mb-1">
            {t('aiProvider')}
          </label>
          <select
            className="w-full px-3 py-2 rounded-lg border border-[var(--border2)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)] transition-colors"
            value={store.provider}
            onChange={(e) => store.setProvider(e.target.value as 'openai' | 'gemini')}
          >
            <option value="openai">{t('openaiOption')}</option>
            <option value="gemini">{t('geminiOption')}</option>
          </select>
        </div>

        {/* API Key */}
        <div className="mb-3">
          <label className="block text-xs font-semibold text-[var(--text2)] mb-1">
            {t('apiKey')}
          </label>
          <div className="flex gap-1.5">
            <input
              type={keyVisible ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => handleKeyChange(e.target.value)}
              placeholder={store.provider === 'openai' ? 'sk-...' : 'AIza...'}
              className="flex-1 px-3 py-2 rounded-lg border border-[var(--border2)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)] transition-colors font-mono"
            />
            <button
              onClick={() => setKeyVisible((v) => !v)}
              className="px-2.5 rounded-lg border border-[var(--border2)] bg-[var(--bg3)] text-sm hover:bg-[var(--border)] transition-colors"
              title={keyVisible ? t('hideKey') : t('showKey')}
            >
              {keyVisible ? '🙈' : '👁'}
            </button>
          </div>
          <p className="text-[10px] text-[var(--text3)] mt-1">{t('keyNote')}</p>
        </div>

        {/* Key status */}
        {apiKey && (
          <div
            className={`text-xs font-medium px-3 py-2 rounded-lg ${
              keyOk
                ? 'bg-[var(--success-bg)] text-[var(--success)] border border-emerald-200 dark:border-emerald-900'
                : 'bg-[var(--warning-bg)] text-[var(--warning)] border border-amber-200 dark:border-amber-900'
            }`}
          >
            {keyOk ? '✅ ' + t('keyMasked') : '⚠️ Key seems too short'}
          </div>
        )}
      </div>

      {/* Platforms */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <h3 className="text-[11px] font-bold uppercase tracking-widest text-[var(--text3)] mb-3 flex items-center gap-2">
          🏪 {t('platforms')}
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {PLATFORMS.map((p) => {
            const selected = store.selectedPlatforms.includes(p.id as PlatformId);
            return (
              <button
                key={p.id}
                onClick={() => store.togglePlatform(p.id as PlatformId)}
                className={`
                  flex items-center gap-1.5 p-2 rounded-lg border text-xs font-semibold
                  transition-all text-left
                  ${selected
                    ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--text2)] hover:border-[var(--accent)] hover:bg-[var(--accent-bg)]'
                  }
                `}
              >
                <span
                  className={`
                    w-3.5 h-3.5 rounded-[3px] border flex items-center justify-center text-[9px]
                    ${selected
                      ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                      : 'border-[var(--border2)]'
                    }
                  `}
                >
                  {selected ? '✓' : ''}
                </span>
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Options */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <h3 className="text-[11px] font-bold uppercase tracking-widest text-[var(--text3)] mb-3 flex items-center gap-2">
          ⚙️ {t('options')}
        </h3>

        <div className="mb-3">
          <label className="block text-xs font-semibold text-[var(--text2)] mb-1">{t('outputLang')}</label>
          <select
            className="w-full px-3 py-2 rounded-lg border border-[var(--border2)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)]"
            value={store.outputLanguage}
            onChange={(e) => store.setOutputLanguage(e.target.value as 'english' | 'bangla')}
          >
            <option value="english">English</option>
            <option value="bangla">বাংলা (Bengali)</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="block text-xs font-semibold text-[var(--text2)] mb-1">{t('keywordCount')}</label>
          <select
            className="w-full px-3 py-2 rounded-lg border border-[var(--border2)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)]"
            value={store.keywordCount}
            onChange={(e) => store.setKeywordCount(Number(e.target.value))}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={30}>30</option>
            <option value={45}>45</option>
            <option value={50}>50</option>
          </select>
        </div>

        <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[var(--text2)]">
          <input
            type="checkbox"
            checked={store.generatePrompt}
            onChange={(e) => store.setGeneratePrompt(e.target.checked)}
            className="accent-[var(--accent)] w-3.5 h-3.5"
          />
          {t('generatePrompt')}
        </label>
      </div>
    </aside>
  );
}
