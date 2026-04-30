// app/page.tsx
'use client';

import { useState, useCallback, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { useTranslation } from '@/lib/useTranslation';
import { showToast } from '@/components/Toaster';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { Dropzone } from '@/components/Dropzone';
import { ImageCard } from '@/components/ImageCard';
import { BulkEditModal } from '@/components/BulkEditModal';
import { ExportModal } from '@/components/ExportModal';
import { GuideModal } from '@/components/GuideModal';
import type { GenerateRequest, ApiResponse, StockFile } from '@/types';

const CONCURRENCY = 3;

export default function Home() {
  const { t } = useTranslation();
  const store = useAppStore();

  const [showGuide, setShowGuide] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  // Sync theme class on mount
  useEffect(() => {
    document.documentElement.classList.toggle('dark', store.theme === 'dark');
  }, [store.theme]);

  // ── Generate single file ───────────────────────────────────────────────────
  const generateFile = useCallback(
    async (file: StockFile): Promise<void> => {
      const apiKey = sessionStorage.getItem('smp_apikey') ?? '';
      if (!apiKey || apiKey.trim().length < 10) {
        showToast(t('apiKeyMissing'), 'error');
        return;
      }
      if (!store.selectedPlatforms.length) {
        showToast(t('noPlatforms'), 'error');
        return;
      }

      store.updateFile(file.id, { status: 'processing' });

      try {
        // Read image as base64 (only for raster)
        let imageData: string | undefined;
        if (!file.isVector && file.thumb) {
          // thumb is already a data URL – use it directly (low-res is fine for metadata)
          imageData = file.thumb;
        }

        const body: GenerateRequest = {
          provider: store.provider,
          apiKey: apiKey.trim(),
          platforms: store.selectedPlatforms,
          outputLanguage: store.outputLanguage,
          keywordCount: store.keywordCount,
          generatePrompt: store.generatePrompt,
          fileName: file.name,
          isVector: file.isVector,
          userNote: file.userNote,
          imageData,
        };

        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        const data: ApiResponse = await res.json();

        if (!data.ok) {
          throw new Error(data.error ?? 'Unknown error');
        }

        store.updateFile(file.id, {
          status: 'done',
          meta: data.meta,
          activePlatform: store.selectedPlatforms[0],
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Request failed';
        store.updateFile(file.id, {
          status: 'error',
          meta: { error: msg },
        });
        showToast(t('apiError') + msg, 'error');
      }
    },
    [store, t]
  );

  // ── Generate all (with concurrency limit) ─────────────────────────────────
  const generateAll = useCallback(async () => {
    const apiKey = sessionStorage.getItem('smp_apikey') ?? '';
    if (!apiKey || apiKey.trim().length < 10) {
      showToast(t('apiKeyMissing'), 'error');
      return;
    }
    if (!store.files.length) {
      showToast(t('noFilesYet'), 'error');
      return;
    }
    if (!store.selectedPlatforms.length) {
      showToast(t('noPlatforms'), 'error');
      return;
    }

    // Only queue files not already done/processing
    const queue = store.files.filter(
      (f) => f.status === 'pending' || f.status === 'error'
    );
    if (!queue.length) {
      showToast('All files are already processed!', 'info');
      return;
    }

    setProcessing(true);
    setProgress({ done: 0, total: queue.length });

    let idx = 0;
    let done = 0;

    async function worker() {
      while (idx < queue.length) {
        const file = queue[idx++];
        await generateFile(file);
        done++;
        setProgress({ done, total: queue.length });
      }
    }

    // Run CONCURRENCY workers in parallel
    await Promise.all(
      Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker)
    );

    setProcessing(false);
    showToast(t('genDone'), 'success');
  }, [store.files, store.selectedPlatforms, generateFile, t]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleRegenerate = useCallback(
    (id: string) => {
      const file = store.files.find((f) => f.id === id);
      if (file) generateFile(file);
    },
    [store.files, generateFile]
  );

  const pct = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;
  const doneCount = store.files.filter((f) => f.status === 'done').length;
  const selectedCount = store.selectedFileIds.length;

  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg)]">
      <Header onGuide={() => setShowGuide(true)} />

      <main className="flex-1 max-w-[1280px] mx-auto w-full px-4 md:px-6 py-6 grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">

        {/* ── Sidebar ── */}
        <Sidebar />

        {/* ── Main content ── */}
        <div className="flex flex-col gap-4 min-w-0">

          {/* Dropzone */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm">
            <Dropzone />
          </div>

          {/* Progress bar */}
          {processing && (
            <div className="animate-slide-up">
              <div className="flex justify-between text-xs text-[var(--text2)] mb-1.5 font-medium">
                <span>{t('processing')}</span>
                <span className="tabular-nums">{progress.done} / {progress.total}</span>
              </div>
              <div className="h-1.5 bg-[var(--bg3)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )}

          {/* Toolbar */}
          {store.files.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap animate-fade-in">
              {/* File count */}
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[var(--accent-bg)] text-[var(--accent)] border border-[var(--accent-border)]">
                {store.files.length} {t('filesLoaded')}
                {doneCount > 0 && ` · ${doneCount} done`}
              </span>

              <div className="ml-auto flex items-center gap-2 flex-wrap">
                {/* Select all / clear */}
                <button
                  onClick={store.selectAll}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border2)] bg-[var(--surface)] text-[var(--text2)] hover:bg-[var(--bg3)] transition-colors"
                >
                  {t('selectAll')}
                </button>

                {selectedCount > 0 && (
                  <button
                    onClick={() => setShowBulk(true)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--accent-border)] bg-[var(--accent-bg)] text-[var(--accent)] hover:opacity-90 transition-opacity"
                  >
                    ✏️ {t('bulkEdit')} ({selectedCount})
                  </button>
                )}

                <button
                  onClick={() => {
                    if (window.confirm(t('removeConfirm'))) store.clearFiles();
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 dark:border-red-900 bg-[var(--error-bg)] text-[var(--error)] hover:opacity-90 transition-opacity"
                >
                  🗑 {t('clearAll')}
                </button>

                {/* Export CSV */}
                {doneCount > 0 && (
                  <button
                    onClick={() => setShowExport(true)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-200 dark:border-emerald-900 bg-[var(--success-bg)] text-[var(--success)] hover:opacity-90 transition-opacity"
                  >
                    📥 {t('exportCsv')}
                  </button>
                )}

                {/* Generate all */}
                <button
                  onClick={generateAll}
                  disabled={processing}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent)] text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {processing ? (
                    <>
                      <span className="inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing…
                    </>
                  ) : (
                    <>✨ {t('generateAll')}</>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Image grid */}
          {store.files.length > 0 ? (
            <div className="flex flex-col gap-3">
              {store.files.map((file) => (
                <ImageCard
                  key={file.id}
                  file={file}
                  onRegenerate={handleRegenerate}
                />
              ))}
            </div>
          ) : (
            /* Empty state */
            <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
              <div className="text-6xl mb-4 opacity-40">🖼️</div>
              <h3 className="text-lg font-bold text-[var(--text)] mb-2">{t('emptyTitle')}</h3>
              <p className="text-sm text-[var(--text2)] max-w-xs">{t('emptySub')}</p>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {showGuide  && <GuideModal  onClose={() => setShowGuide(false)} />}
      {showExport && <ExportModal onClose={() => setShowExport(false)} />}
      {showBulk   && <BulkEditModal onClose={() => setShowBulk(false)} />}
    </div>
  );
}
