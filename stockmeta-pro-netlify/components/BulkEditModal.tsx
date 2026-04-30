// components/BulkEditModal.tsx
'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { useTranslation } from '@/lib/useTranslation';
import { showToast } from './Toaster';
import type { PlatformId } from '@/types';

interface Props {
  onClose: () => void;
}

export function BulkEditModal({ onClose }: Props) {
  const { t } = useTranslation();
  const store = useAppStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState('');

  const selectedCount = store.selectedFileIds.length;

  function apply() {
    const platforms = store.selectedPlatforms as PlatformId[];

    store.selectedFileIds.forEach((id) => {
      const file = store.files.find((f) => f.id === id);
      if (!file) return;

      const current = file.meta ?? {};
      const updatedPlatforms = { ...(current.platforms ?? {}) };

      platforms.forEach((pid) => {
        updatedPlatforms[pid] = {
          ...(updatedPlatforms[pid] ?? {}),
          ...(title       ? { title }       : {}),
          ...(description ? { description } : {}),
          ...(keywords    ? { keywords }    : {}),
        };
      });

      store.updateFile(id, {
        status: file.status === 'pending' ? 'done' : file.status,
        meta: {
          ...current,
          ...(title       ? { title }       : {}),
          ...(description ? { description } : {}),
          ...(keywords    ? { keywords }    : {}),
          platforms: updatedPlatforms,
        },
      });
    });

    showToast(t('bulkApplied'), 'success');
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-[var(--surface)] border border-[var(--border2)] rounded-2xl shadow-2xl w-full max-w-md p-6 animate-slide-up">
        <h2 className="text-base font-extrabold mb-1 flex items-center gap-2">
          ✏️ {t('bulkEditTitle')}
        </h2>
        <p className="text-xs text-[var(--text2)] mb-4">
          {selectedCount} file{selectedCount !== 1 ? 's' : ''} selected. {t('bulkInfo')}
        </p>

        {/* Title */}
        <div className="mb-3">
          <label className="block text-xs font-semibold text-[var(--text2)] mb-1">{t('bulkTitleLabel')}</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Leave blank to keep existing"
            className="w-full px-3 py-2 rounded-lg border border-[var(--border2)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)] transition-colors"
          />
        </div>

        {/* Description */}
        <div className="mb-3">
          <label className="block text-xs font-semibold text-[var(--text2)] mb-1">{t('bulkDescLabel')}</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Leave blank to keep existing"
            rows={3}
            className="w-full px-3 py-2 rounded-lg border border-[var(--border2)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)] transition-colors resize-y"
          />
        </div>

        {/* Keywords */}
        <div className="mb-5">
          <label className="block text-xs font-semibold text-[var(--text2)] mb-1">{t('bulkKwLabel')}</label>
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="keyword1, keyword2, keyword3…"
            className="w-full px-3 py-2 rounded-lg border border-[var(--border2)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)] transition-colors"
          />
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-[var(--border)]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-semibold border border-[var(--border2)] bg-[var(--bg3)] text-[var(--text2)] hover:bg-[var(--border)] transition-colors"
          >
            {t('cancel')}
          </button>
          <button
            onClick={apply}
            disabled={!title && !description && !keywords}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            {t('applySelected')}
          </button>
        </div>
      </div>
    </div>
  );
}
