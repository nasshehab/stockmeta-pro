// lib/ai-client.ts
// Server-side only – API keys never leave this module.

import type { GenerateRequest, GeneratedMeta, PlatformId } from '@/types';
import { PLATFORMS, getPlatformPromptRules } from './platforms';

// ─── Prompt builder ───────────────────────────────────────────────────────────

function buildSystemPrompt(
  platformIds: PlatformId[],
  keywordCount: number,
  outputLanguage: string,
  generatePrompt: boolean
): string {
  const platformLabels = platformIds
    .map((id) => PLATFORMS.find((p) => p.id === id)?.label ?? id)
    .join(', ');

  const langNote =
    outputLanguage === 'bangla'
      ? ' Write ALL metadata values in Bengali (Bangla) language only.'
      : '';

  const promptField = generatePrompt
    ? `\n  "prompt": "<creative AI image generation prompt, max 120 chars>",`
    : '';

  const platformEntries = platformIds
    .map(
      (id) =>
        `    "${id}": {\n` +
        `      "title": "...",\n` +
        `      "description": "...",\n` +
        `      "keywords": "..."${generatePrompt ? ',\n      "prompt": "..."' : ''}\n` +
        `    }`
    )
    .join(',\n');

  const rules = platformIds.map(getPlatformPromptRules).filter(Boolean).join('\n- ');

  return `You are a professional stock media metadata specialist. Your task is to generate highly optimised, SEO-friendly metadata for stock platforms: ${platformLabels}.${langNote}

Platform-specific rules:
- ${rules}
- General: keywords must be relevant, specific, comma-separated; no brand names; no offensive content.

Respond with ONLY a valid JSON object — no markdown fences, no explanation:
{
  "title": "<best universal title, max 70 chars>",
  "description": "<universal description, 150–200 chars>",
  "keywords": "<${keywordCount} comma-separated terms>",${promptField}
  "platforms": {
${platformEntries}
  }
}`;
}

function buildUserPrompt(
  fileName: string,
  isVector: boolean,
  userNote?: string
): string {
  const note = userNote ? ` Additional context: ${userNote}` : '';
  if (isVector) {
    return `Generate stock metadata for a vector graphic file named: "${fileName}".${note}`;
  }
  return `Analyse this stock image (filename: "${fileName}") and generate optimised metadata.${note}`;
}

// ─── JSON parser ─────────────────────────────────────────────────────────────

function parseJSON(raw: string, platformIds: PlatformId[], generatePrompt: boolean): GeneratedMeta {
  // Strip markdown fences if the model ignores the instruction
  const cleaned = raw.replace(/```(?:json)?|```/g, '').trim();
  let obj: Record<string, unknown>;

  try {
    obj = JSON.parse(cleaned);
  } catch {
    // Try to extract JSON object from the text
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('AI returned unparseable response. Please retry.');
    obj = JSON.parse(match[0]);
  }

  // Ensure platforms object exists
  if (!obj.platforms || typeof obj.platforms !== 'object') {
    obj.platforms = {};
  }

  const platforms = obj.platforms as Record<string, unknown>;

  // Fill missing platforms with universal values
  platformIds.forEach((id) => {
    if (!platforms[id] || typeof platforms[id] !== 'object') {
      platforms[id] = {
        title: obj.title,
        description: obj.description,
        keywords: obj.keywords,
        ...(generatePrompt && obj.prompt ? { prompt: obj.prompt } : {}),
      };
    }
  });

  return {
    title: String(obj.title ?? ''),
    description: String(obj.description ?? ''),
    keywords: String(obj.keywords ?? ''),
    ...(generatePrompt && obj.prompt ? { prompt: String(obj.prompt) } : {}),
    platforms: platforms as GeneratedMeta['platforms'],
  };
}

// ─── OpenAI ──────────────────────────────────────────────────────────────────

export async function generateWithOpenAI(req: GenerateRequest): Promise<GeneratedMeta> {
  const { apiKey, platforms, keywordCount, outputLanguage, generatePrompt, fileName, isVector, userNote, imageData } = req;

  const systemPrompt = buildSystemPrompt(platforms, keywordCount, outputLanguage, generatePrompt);
  const userText = buildUserPrompt(fileName, isVector, userNote);

  // Build message content
  type ContentPart =
    | { type: 'text'; text: string }
    | { type: 'image_url'; image_url: { url: string; detail: 'low' | 'high' } };

  let content: string | ContentPart[];

  if (!isVector && imageData) {
    content = [
      { type: 'image_url', image_url: { url: imageData, detail: 'low' } },
      { type: 'text', text: userText },
    ];
  } else {
    content = userText;
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      max_tokens: 1400,
      temperature: 0.7,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content },
      ],
    }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    const msg = err?.error?.message ?? `HTTP ${res.status}`;
    if (res.status === 401) throw new Error('Invalid OpenAI API key. Check your key and try again.');
    if (res.status === 429) throw new Error('OpenAI rate limit or quota exceeded. Wait and retry.');
    throw new Error(msg);
  }

  const data = (await res.json()) as {
    choices: Array<{ message: { content: string } }>;
  };

  const raw = data.choices?.[0]?.message?.content ?? '';
  return parseJSON(raw, platforms, generatePrompt);
}

// ─── Google Gemini ────────────────────────────────────────────────────────────

export async function generateWithGemini(req: GenerateRequest): Promise<GeneratedMeta> {
  const { apiKey, platforms, keywordCount, outputLanguage, generatePrompt, fileName, isVector, userNote, imageData } = req;

  const systemPrompt = buildSystemPrompt(platforms, keywordCount, outputLanguage, generatePrompt);
  const userText = buildUserPrompt(fileName, isVector, userNote);
  const fullPrompt = `${systemPrompt}\n\n${userText}`;

  // Build parts
  type GeminiPart =
    | { text: string }
    | { inline_data: { mime_type: string; data: string } };

  const parts: GeminiPart[] = [];

  if (!isVector && imageData) {
    // imageData is "data:<mime>;base64,<data>"
    const [header, b64] = imageData.split(',');
    const mimeMatch = header.match(/data:([^;]+)/);
    const mimeType = mimeMatch?.[1] ?? 'image/jpeg';
    parts.push({ inline_data: { mime_type: mimeType, data: b64 } });
  }

  parts.push({ text: fullPrompt });

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1400,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    const msg = err?.error?.message ?? `HTTP ${res.status}`;
    if (res.status === 400) throw new Error('Invalid Gemini API key or bad request.');
    if (res.status === 429) throw new Error('Gemini rate limit exceeded. Wait and retry.');
    throw new Error(msg);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content: { parts: Array<{ text?: string }> } }>;
  };

  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  return parseJSON(raw, platforms, generatePrompt);
}
