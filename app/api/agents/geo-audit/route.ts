import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getOptionalGeminiClient, GEMINI_MODEL } from '@/lib/gemini';
import { runGeoAuditLocal } from '@/lib/local-intelligence';

export async function POST(req: NextRequest) {
  let domain = '';
  let brandEntity = '';
  let focusTopic = '';

  try {
    const body = (await req.json()) as {
      domain?: string;
      brandEntity?: string;
      focusTopic?: string;
    };

    domain = (body.domain ?? '').trim();
    brandEntity = (body.brandEntity ?? '').trim();
    focusTopic = (body.focusTopic ?? '').trim();

    if (!domain || !brandEntity) {
      return NextResponse.json(
        { error: 'Please provide both a brand entity name and domain.' },
        { status: 400 }
      );
    }

    const fallback = runGeoAuditLocal({ domain, brandEntity, focusTopic });
    const ai = getOptionalGeminiClient();
    if (!ai) {
      return NextResponse.json({ status: 'ok', audit: fallback });
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Perform a Generative Engine Optimization (GEO) & AI Answer Visibility audit for:\nEntity: ${brandEntity}\nDomain: ${domain}\nCore Positioning Topic: ${focusTopic || 'Enterprise AI & Social Intelligence'}\n\nReturn an entity authority score (0-100), executive diagnosis, 4 concrete GEO optimization actions, 3 recommended Schema.org entity relationships, and 3 target AI answer prompts.`,
      config: {
        systemInstruction:
          'You are the GEO & AI Answer Visibility Agent inside PulseTact. Provide practical, high-precision SEO and Generative Engine Optimization advice focused on entity clarity, structured Schema.org graphs, and citation-worthy authority.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            authorityScore: { type: Type.NUMBER },
            diagnosis: { type: Type.STRING },
            geoActions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  impact: { type: Type.STRING },
                  detail: { type: Type.STRING },
                },
              },
            },
            schemaGraphTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            targetPrompts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return NextResponse.json({ status: 'ok', audit: parsed });
  } catch {
    if (domain && brandEntity) {
      return NextResponse.json({
        status: 'ok',
        audit: runGeoAuditLocal({ domain, brandEntity, focusTopic }),
      });
    }
    return NextResponse.json(
      { status: 'error', error: 'Invalid GEO audit payload.' },
      { status: 400 }
    );
  }
}
