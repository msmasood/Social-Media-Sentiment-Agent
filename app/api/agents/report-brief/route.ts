import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getOptionalGeminiClient, GEMINI_MODEL } from '@/lib/gemini';
import { synthesizeReportBriefLocal } from '@/lib/local-intelligence';

export async function POST(req: NextRequest) {
  let payload: {
    reportTitle?: string;
    audience?: string;
    workspaceName?: string;
    sections?: string[];
    metricsSummary?: string;
  } = {};

  try {
    payload = (await req.json()) as typeof payload;
    const fallback = synthesizeReportBriefLocal(payload);
    const ai = getOptionalGeminiClient();
    if (!ai) {
      return NextResponse.json({ status: 'ok', brief: fallback });
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Generate an executive intelligence briefing narrative for:\nReport Title: ${payload.reportTitle || 'Weekly Multi-Agent Social Intelligence Brief'}\nTarget Audience: ${payload.audience || 'Executive Leadership'}\nWorkspace: ${payload.workspaceName || 'VisionTact Global Studio'}\nIncluded Modules: ${(payload.sections ?? []).join(', ')}\nKey Metrics Context: ${payload.metricsSummary || 'Net Sentiment +62, 58.7K mentions, +312% emerging trend velocity, 1 critical agency throttling alert, 83% GEO citation share.'}`,
      config: {
        systemInstruction:
          'You are the Executive Report Publishing Agent inside PulseTact (by VisionTact). Write crisp, concrete, board-level executive prose with zero fluff or filler.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveHeadline: { type: Type.STRING },
            openingNarrative: { type: Type.STRING },
            keyRisks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            strategicRecommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            closingOutlook: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return NextResponse.json({ status: 'ok', brief: parsed });
  } catch {
    return NextResponse.json({
      status: 'ok',
      brief: synthesizeReportBriefLocal(payload),
    });
  }
}
