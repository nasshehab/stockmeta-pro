// components/Dropzone.tsx
'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useTranslation } from '@/lib/useTranslation';
import { useAppStore } from '@/lib/store';
import { showToast } from './Toaster';
import type { StockFile } from '@/types';

const ACCEPTED_TYPES: Record<string, string[]> = {
  'image/jpeg':           ['.jpg', '.jpeg'],
  'image/png':            ['.png'],
  'image/webp':           ['.webp'],
  'application/postscript': ['.eps'],
  // .ai files often come as application/illustrator or octet-stream
  'application/illustrator':  ['.ai'],
  'application/octet-stream': ['.ai', '.eps'],
};

const MAX_BATCH_BYTES = 50 * 1024 * 1024; // 50 MB

function isVector(file: File): boolean {
  const ext = file.name.split('.').pop()?.toLowerCase();
  return ext === 'eps' || ext === 'ai';
}

export function Dropzone() {
  const { t } = useTranslation();
  const addFiles = useAppStore((s) => s.addFiles);
  const existingFiles = useAppStore((s) => s.files);

  const onDrop = useCallback(
    async (accepted: File[]) => {
      const batchSize = existingFiles.reduce((s, f) => s + f.size, 0);
      let remaining = MAX_BATCH_BYTES - batchSize;

      const newItems: StockFile[] = [];

      for (const file of accepted) {
        if (file.size > remaining) {
          showToast('Batch limit 50 MB reached. Some files skipped.', 'warning');
          break;
        }
        remaining -= file.size;

        const id = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
        const vec = isVector(file);

        // Generate thumbnail for raster images
        let thumb: string | undefined;
        if (!vec) {
          thumb = await new Promise<string>((res, rej) => {
            const reader = new FileReader();
            reader.onload = (e) => res(e.target?.result as string);
            reader.onerror = rej;
            reader.readAsDataURL(file);
          });
        }

        newItems.push({
          id,
          name: file.name,
          size: file.size,
          isVector: vec,
          thumb,
          status: 'pending',
          meta: {},
          activePlatform: undefined,
          userNote: '',
          // Attach the raw File so the API route can encode it
          // (cast through unknown – we extend the type for internal use)
          ...(({ _file: file } as unknown) as object),
        } as StockFile & { _file: File });
      }

      if (newItems.length) {
        addFiles(newItems);
        showToast(`${newItems.length} ${t('filesLoaded')}`, 'info');
      }
    },
    [addFiles, existingFiles, t]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    multiple: true,
  });

  return (
    <div
      {...getRootProps()}
      className={`
        relative flex flex-col items-center justify-center gap-3
        rounded-xl border-2 border-dashed p-10 cursor-pointer
        transition-all duration-200 select-none
        ${isDragActive
          ? 'border-[var(--accent)] bg-[var(--accent-bg)] scale-[1.01]'
          : 'border-[var(--border2)] bg-[var(--bg)] hover:border-[var(--accent)] hover:bg-[var(--accent-bg)]'
        }
      `}
    >
      <input {...getInputProps()} />

      <div className="text-5xl opacity-60">{isDragActive ? '📂' : '📁'}</div>

      <div className="text-center">
        <p className="font-bold text-[var(--text)]">{t('dropTitle')}</p>
        <p className="text-sm text-[var(--text2)] mt-1">{t('dropSub')}</p>
        <p className="text-xs text-[var(--text3)] mt-2">{t('dropFormats')}</p>
      </div>

      <div className="flex gap-2 flex-wrap justify-center">
        {['JPG', 'PNG', 'WebP', 'EPS', 'AI'].map((ext) => (
          <span
            key={ext}
            className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--bg3)] border border-[var(--border)] text-[var(--text3)]"
          >
            .{ext}
          </span>
        ))}
      </div>
    </div>
  );
}
