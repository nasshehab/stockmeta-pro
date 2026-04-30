// types/index.ts
export type AIProvider = 'openai' | 'gemini';
export type FileStatus = 'pending' | 'processing' | 'done' | 'error';
export type PlatformId = 'adobe' | 'shutterstock' | '123rf' | 'freepik' | 'vecteezy' | 'pond5';

export interface PlatformMeta {
  title?: string;
  description?: string;
  keywords?: string;
  prompt?: string;
}

export interface GeneratedMeta {
  title?: string;
  description?: string;
  keywords?: string;
  prompt?: string;
  platforms: Partial<Record<PlatformId, PlatformMeta>>;
  error?: string;
}

export interface StockFile {
  id: string;
  name: string;
  size: number;
  isVector: boolean;
  thumb?: string;
  status: FileStatus;
  meta: Partial<GeneratedMeta>;
  activePlatform?: PlatformId;
  userNote?: string;
}

export interface PlatformConfig {
  id: PlatformId;
  label: string;
  headers: string[];
  fields: Array<'filename' | 'title' | 'description' | 'keywords' | 'prompt'>;
}

export interface AppSettings {
  provider: AIProvider;
  apiKey: string;
  selectedPlatforms: PlatformId[];
  outputLanguage: 'english' | 'bangla';
  keywordCount: number;
  generatePrompt: boolean;
}

export interface GenerateRequest {
  provider: AIProvider;
  apiKey: string;
  platforms: PlatformId[];
  outputLanguage: string;
  keywordCount: number;
  generatePrompt: boolean;
  fileName: string;
  isVector: boolean;
  userNote?: string;
  imageData?: string;
}

export interface GenerateResponse {
  ok: true;
  meta: GeneratedMeta;
}

export interface ErrorResponse {
  ok: false;
  error: string;
}

export type ApiResponse = GenerateResponse | ErrorResponse;

export interface ExportOptions {
  platform: PlatformId;
  fields: Array<'filename' | 'title' | 'description' | 'keywords' | 'prompt'>;
}
