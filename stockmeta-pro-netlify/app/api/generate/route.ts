// app/api/generate/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { generateWithOpenAI, generateWithGemini } from '@/lib/ai-client';
import type { GenerateRequest, ApiResponse } from '@/types';

export const runtime = 'nodejs';
export const maxDuration = 60; // seconds

export async function POST(req: NextRequest): Promise<NextResponse<ApiResponse>> {
  let body: GenerateRequest;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const { provider, apiKey, platforms, fileName, isVector, keywordCount, outputLanguage, generatePrompt, imageData, userNote } = body;

  // Validate required fields
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length < 10) {
    return NextResponse.json({ ok: false, error: 'API key is missing or too short.' }, { status: 400 });
  }
  if (!platforms || !Array.isArray(platforms) || platforms.length === 0) {
    return NextResponse.json({ ok: false, error: 'At least one platform must be selected.' }, { status: 400 });
  }
  if (!fileName) {
    return NextResponse.json({ ok: false, error: 'fileName is required.' }, { status: 400 });
  }

  // Validate image data size (max 10 MB base64 ≈ 7.5 MB raw)
  if (imageData && imageData.length > 14_000_000) {
    return NextResponse.json(
      { ok: false, error: 'Image too large for vision API. Please use a smaller file.' },
      { status: 413 }
    );
  }

  const sanitizedReq: GenerateRequest = {
    provider: provider === 'gemini' ? 'gemini' : 'openai',
    apiKey: apiKey.trim(),
    platforms,
    fileName,
    isVector: Boolean(isVector),
    keywordCount: Math.min(Math.max(Number(keywordCount) || 30, 10), 50),
    outputLanguage: outputLanguage === 'bangla' ? 'bangla' : 'english',
    generatePrompt: Boolean(generatePrompt),
    imageData,
    userNote,
  };

  try {
    const meta =
      sanitizedReq.provider === 'gemini'
        ? await generateWithGemini(sanitizedReq)
        : await generateWithOpenAI(sanitizedReq);

    return NextResponse.json({ ok: true, meta });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error occurred.';
    const status = message.toLowerCase().includes('key') || message.toLowerCase().includes('auth')
      ? 401
      : message.toLowerCase().includes('rate') || message.toLowerCase().includes('quota')
      ? 429
      : 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
