import { NextRequest, NextResponse } from 'next/server';
import { analyzeSample } from '@/src/social/sentiment';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const texts = Array.isArray(body) ? body : body?.texts;

    if (!Array.isArray(texts) || !texts.every((item) => typeof item === 'string')) {
      return NextResponse.json(
        {
          status: 'error',
          error: 'Request body must be a JSON array of strings or { "texts": string[] }',
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      status: 'ok',
      results: analyzeSample(texts),
    });
  } catch {
    return NextResponse.json(
      { status: 'error', error: 'Invalid JSON payload' },
      { status: 400 }
    );
  }
}
