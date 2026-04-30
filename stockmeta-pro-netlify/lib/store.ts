// lib/store.ts
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StockFile, PlatformId, AIProvider } from '@/types';

interface AppState {
  // UI
  lang: 'en' | 'bn';
  theme: 'light' | 'dark';
  setLang: (l: 'en' | 'bn') => void;
  setTheme: (t: 'light' | 'dark') => void;

  // Settings
  provider: AIProvider;
  selectedPlatforms: PlatformId[];
  outputLanguage: 'english' | 'bangla';
  keywordCount: number;
  generatePrompt: boolean;
  setProvider: (p: AIProvider) => void;
  togglePlatform: (id: PlatformId) => void;
  setOutputLanguage: (l: 'english' | 'bangla') => void;
  setKeywordCount: (n: number) => void;
  setGeneratePrompt: (v: boolean) => void;

  // Files
  files: StockFile[];
  selectedFileIds: string[];
  addFiles: (fs: StockFile[]) => void;
  removeFile: (id: string) => void;
  clearFiles: () => void;
  updateFile: (id: string, patch: Partial<StockFile>) => void;
  toggleSelect: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // UI
      lang: 'en',
      theme: 'light',
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),

      // Settings
      provider: 'openai',
      selectedPlatforms: ['adobe', 'shutterstock'],
      outputLanguage: 'english',
      keywordCount: 30,
      generatePrompt: true,
      setProvider: (provider) => set({ provider }),
      togglePlatform: (id) =>
        set((s) => ({
          selectedPlatforms: s.selectedPlatforms.includes(id)
            ? s.selectedPlatforms.filter((p) => p !== id)
            : [...s.selectedPlatforms, id],
        })),
      setOutputLanguage: (outputLanguage) => set({ outputLanguage }),
      setKeywordCount: (keywordCount) => set({ keywordCount }),
      setGeneratePrompt: (generatePrompt) => set({ generatePrompt }),

      // Files — persisted as drafts
      files: [],
      selectedFileIds: [],
      addFiles: (newFiles) =>
        set((s) => ({
          files: [
            ...s.files,
            // Don't add duplicates by name
            ...newFiles.filter((nf) => !s.files.some((ef) => ef.name === nf.name && ef.size === nf.size)),
          ],
        })),
      removeFile: (id) =>
        set((s) => ({
          files: s.files.filter((f) => f.id !== id),
          selectedFileIds: s.selectedFileIds.filter((sid) => sid !== id),
        })),
      clearFiles: () => set({ files: [], selectedFileIds: [] }),
      updateFile: (id, patch) =>
        set((s) => ({
          files: s.files.map((f) => (f.id === id ? { ...f, ...patch } : f)),
        })),
      toggleSelect: (id) =>
        set((s) => ({
          selectedFileIds: s.selectedFileIds.includes(id)
            ? s.selectedFileIds.filter((sid) => sid !== id)
            : [...s.selectedFileIds, id],
        })),
      selectAll: () =>
        set((s) => ({ selectedFileIds: s.files.map((f) => f.id) })),
      clearSelection: () => set({ selectedFileIds: [] }),
    }),
    {
      name: 'stockmeta-pro-store',
      // Don't persist thumbs (too large), only meta/status
      partialize: (s) => ({
        lang: s.lang,
        theme: s.theme,
        provider: s.provider,
        selectedPlatforms: s.selectedPlatforms,
        outputLanguage: s.outputLanguage,
        keywordCount: s.keywordCount,
        generatePrompt: s.generatePrompt,
        // Persist file meta/status but drop thumb to save space
        files: s.files.map((f) => ({ ...f, thumb: undefined })),
      }),
    }
  )
);
