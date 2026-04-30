// lib/csv-generator.ts
import type { StockFile, PlatformId, ExportOptions } from '@/types';
import { PLATFORM_MAP } from './platforms';

/** Escape a CSV cell value: wrap in quotes, escape inner quotes. */
function csvCell(val: string): string {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

/**
 * Build a CSV string for the given files and export options.
 * Only files with status === 'done' are included.
 */
export function buildCSV(files: StockFile[], options: ExportOptions): string {
  const { platform, fields } = options;
  const platformCfg = PLATFORM_MAP[platform];
  if (!platformCfg) throw new Error(`Unknown platform: ${platform}`);

  // Map each requested field to the correct header label
  const headerMap: Record<string, string> = {};
  platformCfg.fields.forEach((f, i) => {
    headerMap[f] = platformCfg.headers[i] ?? f;
  });

  const activeFields = fields.filter((f) => platformCfg.fields.includes(f));
  const headers = activeFields.map((f) => csvCell(headerMap[f] ?? f));

  const donFiles = files.filter((f) => f.status === 'done');

  const rows = donFiles.map((item) => {
    const m = item.meta;
    const pm = m.platforms?.[platform] ?? {};

    return activeFields
      .map((field) => {
        switch (field) {
          case 'filename':
            return csvCell(item.name);
          case 'title':
            return csvCell(pm.title ?? m.title ?? '');
          case 'description':
            return csvCell(pm.description ?? m.description ?? '');
          case 'keywords':
            return csvCell(pm.keywords ?? m.keywords ?? '');
          case 'prompt':
            return csvCell(pm.prompt ?? m.prompt ?? '');
          default:
            return csvCell('');
        }
      })
      .join(',');
  });

  return [headers.join(','), ...rows].join('\r\n');
}
