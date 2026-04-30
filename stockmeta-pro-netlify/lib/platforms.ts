// lib/platforms.ts
import type { PlatformConfig, PlatformId } from '@/types';

export const PLATFORMS: PlatformConfig[] = [
  {
    id: 'adobe',
    label: 'Adobe Stock',
    headers: ['Filename', 'Title', 'Description', 'Keywords'],
    fields: ['filename', 'title', 'description', 'keywords'],
  },
  {
    id: 'shutterstock',
    label: 'Shutterstock',
    headers: ['filename', 'description', 'keywords', 'categories', 'editorial', 'mature_content', 'illustration'],
    fields: ['filename', 'description', 'keywords'],
  },
  {
    id: '123rf',
    label: '123RF',
    headers: ['file_name', 'title', 'description', 'keywords'],
    fields: ['filename', 'title', 'description', 'keywords'],
  },
  {
    id: 'freepik',
    label: 'Freepik',
    headers: ['filename', 'title', 'description', 'tags'],
    fields: ['filename', 'title', 'description', 'keywords'],
  },
  {
    id: 'vecteezy',
    label: 'Vecteezy',
    headers: ['filename', 'title', 'description', 'keywords'],
    fields: ['filename', 'title', 'description', 'keywords'],
  },
  {
    id: 'pond5',
    label: 'Pond5',
    headers: ['filename', 'title', 'description', 'keywords', 'prompt'],
    fields: ['filename', 'title', 'description', 'keywords', 'prompt'],
  },
];

export const PLATFORM_MAP: Record<PlatformId, PlatformConfig> = Object.fromEntries(
  PLATFORMS.map((p) => [p.id, p])
) as Record<PlatformId, PlatformConfig>;

/** Platform-specific system prompt instructions */
export function getPlatformPromptRules(platform: PlatformId): string {
  switch (platform) {
    case 'adobe':
      return 'Adobe Stock: Title max 70 chars (no special chars), description 150–200 chars, 10–50 keyword phrases.';
    case 'shutterstock':
      return 'Shutterstock: No title field in CSV. Description 200 chars max. Keywords comma-separated, 50 max.';
    case '123rf':
      return '123RF: Title 60 chars max. Description 200 chars. Keywords 50 max.';
    case 'freepik':
      return 'Freepik: Title 80 chars. Description 200 chars. Tags/keywords comma-separated.';
    case 'vecteezy':
      return 'Vecteezy: Title 80 chars. Description 200 chars. Keywords comma-separated.';
    case 'pond5':
      return 'Pond5: Title 100 chars. Description 255 chars. Keywords comma-separated. Include a creative prompt.';
    default:
      return '';
  }
}
