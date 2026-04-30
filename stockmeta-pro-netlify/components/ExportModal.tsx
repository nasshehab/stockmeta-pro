// components/ExportModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { useTranslation } from '@/lib/useTranslation';
import { PLATFORMS } from '@/lib/platforms';
import { buildCSV } from '@/lib/csv-generator';
import { showToast } from './Toaster';
import type { PlatformId } from '@/types';

interface Props {
  onClose: () => void;
}

type Field = 'filename' | 'title' | 'description' | 'keywords' | 'prompt';

export function ExportModal({ onClose }: Props) {
  const { t } = useTranslation();
  const files = useAppStore((s) => s.files);

  const [platform, setPlatform] = useState<PlatformId>('adobe');
  const [activeFields, setActiveFields] = useState<Set<Field>>(new Set());
  const [preview, setPreview] = useState('');

  const platformCfg = PLATFORMS.find((p) => p.id === platform)!;
  const doneCount = files.filter((f) => f.status === 'done').length;

  // Reset fields when platform changes
  useEffect(() => {
    setActiveFields(new Set(platformCfg.fields as Field[]));
  }, [platform, platformCfg]);

  // Update preview
  useEffect(() => {
    if (!platformCfg) return;
    const fields = platformCfg.fields.filter((f) => activeFields.has(f as Field)) as Field[];
    if (!files.length || !fields.length) {
      setPreview(fields.map((f) => `"${f}"`).join(',') + '\n(no done files yet)');
      return;
    }
    try {
      const csv = buildCSV(files, { platform, fields });
      const lines = csv.split('\r\n').slice(0, 4);
      setPreview(lines.join('\n') + (files.length > 3 ? '\n…' : ''));
    } catch {
      setPreview('Error building preview');
    }
  }, [platform, activeFields, files, platformCfg]);

  function toggleField(f: Field) {
    setActiveFields((prev) => {
      const next = new Set(prev);
      if (next.has(f)) next.delete(f); else next.add(f);
      return next;
    });
  }

  function doExport() {
    const fields = platformCfg.fields.filter((f) => activeFields.has(f as Field)) as Field[];
    if (!fields.length) { showToast('Select at least one field.', 'warning'); return; }
    if (!doneCount) { showToast('No completed files to export.', 'warning'); return; }

    const csv = buildCSV(files, { platform, fields });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stockmeta_${platform}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t('exportDone'), 'success');
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-[var(--surface)] border border-[var(--border2)] rounded-2xl shadow-2xl w-full max-w-lg p-6 animate-slide-up">
        <h2 className="text-base font-extrabold mb-4 flex items-center gap-2">
          📥 {t('exportTitle')}
        </h2>

        {/* Platform */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-[var(--text2)] mb-1">{t('selectPlatform')}</label>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as PlatformId)}
            className="w-full px-3 py-2 rounded-lg border border-[var(--border2)] bg-[var(--bg)] text-[var(--text)] text-sm outline-none focus:border-[var(--accent)] transition-colors"
          >
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </div>

        {/* Fields */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-[var(--text2)] mb-2">{t('columns')}</label>
          <div className="flex flex-wrap gap-2">
            {(platformCfg.fields as Field[]).map((f, i) => {
              const header = platformCfg.headers[i] ?? f;
              const active = activeFields.has(f);
              return (
                <button
                  key={f}
                  onClick={() => toggleField(f)}
                  className={`
                    flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all
                    ${active
                      ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent)]'
                      : 'border-[var(--border2)] bg-[var(--bg3)] text-[var(--text2)] hover:border-[var(--accent)]'
                    }
                  `}
                >
                  <span className={`w-3 h-3 rounded-sm border flex items-center justify-center text-[9px] ${active ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'border-[var(--border2)]'}`}>
                    {active ? '✓' : ''}
                  </span>
                  {header}
                </button>
              );
            })}
          </div>
        </div>

        {/* Preview */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-[var(--text2)] mb-1">Preview</label>
          <pre className="bg-[var(--bg3)] border border-[var(--border)] rounded-lg p-3 text-[10px] font-mono text-[var(--accent)] overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">
            {preview || 'Select fields to preview…'}
          </pre>
        </div>

        <p className="text-xs text-[var(--text3)] mb-4">
          {doneCount} file{doneCount !== 1 ? 's' : ''} ready to export.
        </p>

        <div className="flex justify-end gap-2 pt-4 border-t border-[var(--border)]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-semibold border border-[var(--border2)] bg-[var(--bg3)] text-[var(--text2)] hover:bg-[var(--border)] transition-colors"
          >
            {t('cancel')}
          </button>
          <button
            onClick={doExport}
            disabled={!doneCount}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            📥 {t('download')}
          </button>
        </div>
      </div>
    </div>
  );
}
