// components/ImageCard.tsx
'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { useTranslation } from '@/lib/useTranslation';
import { PLATFORMS } from '@/lib/platforms';
import { showToast } from './Toaster';
import type { StockFile, PlatformId } from '@/types';

interface Props {
  file: StockFile;
  onRegenerate: (id: string) => void;
}

function formatSize(bytes: number): string {
  return bytes > 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.round(bytes / 1024)} KB`;
}

function CharCount({ value, max }: { value: string; max: number }) {
  const over = value.length > max;
  return (
    <span className={`text-[10px] tabular-nums ${over ? 'text-red-500 font-bold' : 'text-[var(--text3)]'}`}>
      {value.length}/{max}
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending:    'bg-[var(--bg3)] text-[var(--text3)]',
  processing: 'bg-[var(--warning-bg)] text-[var(--warning)]',
  done:       'bg-[var(--success-bg)] text-[var(--success)]',
  error:      'bg-[var(--error-bg)] text-[var(--error)]',
};

export function ImageCard({ file, onRegenerate }: Props) {
  const { t } = useTranslation();
  const store = useAppStore();
  const selected = store.selectedFileIds.includes(file.id);
  const [activePlatform, setActivePlatform] = useState<PlatformId>(
    file.activePlatform ?? (store.selectedPlatforms[0] as PlatformId) ?? 'adobe'
  );
  const [expanded, setExpanded] = useState(true);

  const selectedPlatforms = store.selectedPlatforms as PlatformId[];
  const pm = file.meta?.platforms?.[activePlatform] ?? {};
  const title       = pm.title       ?? file.meta.title       ?? '';
  const description = pm.description ?? file.meta.description ?? '';
  const keywords    = pm.keywords    ?? file.meta.keywords    ?? '';
  const prompt      = pm.prompt      ?? file.meta.prompt      ?? '';

  function updateField(field: 'title' | 'description' | 'keywords' | 'prompt', value: string) {
    const current = file.meta ?? {};
    const platforms = { ...(current.platforms ?? {}) };
    platforms[activePlatform] = {
      ...(platforms[activePlatform] ?? {}),
      [field]: value,
    };
    // Also update root-level field
    store.updateFile(file.id, {
      meta: { ...current, [field]: value, platforms },
    });
  }

  async function copyMeta() {
    const text = [
      `Title: ${title}`,
      `Description: ${description}`,
      `Keywords: ${keywords}`,
      prompt ? `Prompt: ${prompt}` : '',
    ].filter(Boolean).join('\n');
    await navigator.clipboard.writeText(text);
    showToast(t('copySuccess'), 'success');
  }

  const statusKey = `status_${file.status}` as const;

  return (
    <div
      className={`
        rounded-xl border transition-all duration-150 animate-slide-up
        bg-[var(--surface)] shadow-sm overflow-hidden
        ${selected ? 'border-[var(--accent)] shadow-[0_0_0_2px_rgba(8,145,178,0.15)]' : 'border-[var(--border)]'}
      `}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)]">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={selected}
          onChange={() => store.toggleSelect(file.id)}
          className="w-4 h-4 accent-[var(--accent)] cursor-pointer flex-shrink-0"
        />

        {/* Thumbnail */}
        {file.isVector ? (
          <div className="w-12 h-12 rounded-lg flex-shrink-0 flex items-center justify-center text-2xl bg-gradient-to-br from-[var(--accent-bg)] to-[var(--bg3)] border border-[var(--accent-border)]">
            📐
          </div>
        ) : file.thumb ? (
          <img
            src={file.thumb}
            alt={file.name}
            className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-[var(--border)]"
          />
        ) : (
          <div className="w-12 h-12 rounded-lg skeleton flex-shrink-0" />
        )}

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate text-[var(--text)]" title={file.name}>
            {file.name}
          </p>
          <p className="text-xs text-[var(--text3)]">{formatSize(file.size)}</p>
          {file.isVector && (
            <p className="text-[10px] text-[var(--accent)] mt-0.5">{t('vectorNote')}</p>
          )}
        </div>

        {/* Status badge */}
        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap flex items-center gap-1 ${STATUS_STYLES[file.status]}`}>
          {file.status === 'processing' && (
            <span className="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
          )}
          {t(statusKey)}
        </span>

        {/* Expand / collapse */}
        {file.status === 'done' && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-[var(--text3)] hover:text-[var(--text)] text-xs px-1 transition-colors"
          >
            {expanded ? '▲' : '▼'}
          </button>
        )}

        {/* Remove */}
        <button
          onClick={() => store.removeFile(file.id)}
          title={t('remove')}
          className="text-[var(--text3)] hover:text-red-500 text-sm transition-colors px-1"
        >
          ✕
        </button>
      </div>

      {/* Vector user-note input */}
      {file.isVector && file.status === 'pending' && (
        <div className="px-4 py-2 border-b border-[var(--border)]">
          <input
            type="text"
            placeholder="Optional description (e.g. 'floral mandala pattern in gold')…"
            value={file.userNote ?? ''}
            onChange={(e) => store.updateFile(file.id, { userNote: e.target.value })}
            className="w-full px-3 py-1.5 text-xs rounded-lg border border-[var(--border2)] bg-[var(--bg)] text-[var(--text)] outline-none focus:border-[var(--accent)] transition-colors"
          />
        </div>
      )}

      {/* Error state */}
      {file.status === 'error' && (
        <div className="px-4 py-3 flex items-center gap-3">
          <span className="text-xs text-[var(--error)] flex-1">
            {file.meta.error ?? t('status_error')} — {t('retryable')}
          </span>
          <button
            onClick={() => onRegenerate(file.id)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
          >
            🔄 {t('regenerate')}
          </button>
        </div>
      )}

      {/* Pending — quick generate */}
      {file.status === 'pending' && (
        <div className="px-4 py-2 flex items-center gap-2">
          <button
            onClick={() => onRegenerate(file.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
          >
            ✨ {t('generateAll')}
          </button>
        </div>
      )}

      {/* Processing skeleton */}
      {file.status === 'processing' && (
        <div className="px-4 py-4 flex flex-col gap-2">
          <div className="h-4 skeleton rounded w-3/4" />
          <div className="h-3 skeleton rounded w-full" />
          <div className="h-3 skeleton rounded w-5/6" />
        </div>
      )}

      {/* Done: metadata */}
      {file.status === 'done' && expanded && (
        <div className="px-4 py-4">
          {/* Platform tabs */}
          {selectedPlatforms.length > 1 && (
            <div className="flex gap-1.5 mb-3 flex-wrap">
              {selectedPlatforms.map((pid) => {
                const pl = PLATFORMS.find((p) => p.id === pid);
                return (
                  <button
                    key={pid}
                    onClick={() => setActivePlatform(pid)}
                    className={`
                      px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all
                      ${activePlatform === pid
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg3)] text-[var(--text2)] hover:bg-[var(--border2)]'
                      }
                    `}
                  >
                    {pl?.label ?? pid}
                  </button>
                );
              })}
            </div>
          )}

          {/* Title */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text3)]">{t('title')}</label>
              <CharCount value={title} max={70} />
            </div>
            <input
              type="text"
              value={title}
              maxLength={100}
              onChange={(e) => updateField('title', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>

          {/* Description */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text3)]">{t('description')}</label>
              <CharCount value={description} max={200} />
            </div>
            <textarea
              value={description}
              rows={3}
              onChange={(e) => updateField('description', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)] transition-colors resize-y"
            />
          </div>

          {/* Keywords */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text3)]">{t('keywords')}</label>
              <span className="text-[10px] text-[var(--text3)]">
                {keywords.split(',').filter(Boolean).length} terms
              </span>
            </div>
            <textarea
              value={keywords}
              rows={2}
              onChange={(e) => updateField('keywords', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)] transition-colors resize-y"
            />
          </div>

          {/* Prompt */}
          {store.generatePrompt && prompt && (
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[var(--text3)]">{t('prompt')}</label>
                <CharCount value={prompt} max={120} />
              </div>
              <input
                type="text"
                value={prompt}
                onChange={(e) => updateField('prompt', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)] transition-colors"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <button
              onClick={() => onRegenerate(file.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border2)] bg-[var(--bg3)] text-[var(--text2)] hover:bg-[var(--border)] transition-colors"
            >
              🔄 {t('regenerate')}
            </button>
            <button
              onClick={copyMeta}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border2)] bg-[var(--bg3)] text-[var(--text2)] hover:bg-[var(--border)] transition-colors"
            >
              📋 {t('copyMeta')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
