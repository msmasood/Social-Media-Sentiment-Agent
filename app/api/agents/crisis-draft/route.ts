import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getOptionalGeminiClient, GEMINI_MODEL } from '@/lib/gemini';
import { draftCrisisPlaybookLocal } from '@/lib/local-intelligence';

export async function POST(req: NextRequest) {
  let payload: {
    title?: string;
    severity?: string;
    rootCause?: string;
    sampleQuote?: string;
    tone?: string;
  } = {};

  try {
    payload = (await req.json()) as typeof payload;
    if (!payload.title || !payload.rootCause) {
      return NextResponse.json(
        { error: 'Alert title and root cause are required.' },
        { status: 400 }
      );
    }

    const fallback = draftCrisisPlaybookLocal({
      title: payload.title,
      severity: payload.severity,
      rootCause: payload.rootCause,
      sampleQuote: payload.sampleQuote,
      tone: payload.tone,
    });

    const ai = getOptionalGeminiClient();
    if (!ai) {
      return NextResponse.json({ status: 'ok', draft: fallback });
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Draft a rapid crisis response package for this detected social anomaly:\nAlert: ${payload.title}\nSeverity: ${payload.severity ?? 'Elevated'}\nRoot Cause: ${payload.rootCause}\nSample Public Post: ${payload.sampleQuote ?? 'N/A'}\nPreferred Tone: ${payload.tone ?? 'Calm, transparent, accountable'}`,
      config: {
        systemInstruction:
          'You are the Crisis Communications Agent inside PulseTact. Produce concise, credible, human-sounding statements with zero corporate fluff.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveStatement: { type: Type.STRING },
            socialPostDraft: { type: Type.STRING },
            supportMacro: { type: Type.STRING },
            internalChecklist: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return NextResponse.json({ status: 'ok', draft: parsed });
  } catch {
    if (payload.title && payload.rootCause) {
      return NextResponse.json({
        status: 'ok',
        draft: draftCrisisPlaybookLocal({
          title: payload.title,
          severity: payload.severity,
          rootCause: payload.rootCause,
          sampleQuote: payload.sampleQuote,
          tone: payload.tone,
        }),
      });
    }
    return NextResponse.json(
      { status: 'error', error: 'Unable to parse crisis request.' },
      { status: 400 }
    );
  }
}
