import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getOptionalGeminiClient, GEMINI_MODEL } from '@/lib/gemini';
import { analyzeVisualPostLocal } from '@/lib/local-intelligence';

export async function POST(req: NextRequest) {
  let imageBase64 = '';
  let mimeType = 'image/jpeg';
  let caption = '';
  let brandName = 'Brand';

  try {
    const body = (await req.json()) as {
      imageBase64?: string;
      mimeType?: string;
      caption?: string;
      brandName?: string;
    };

    imageBase64 = (body.imageBase64 ?? '').trim();
    mimeType = (body.mimeType ?? 'image/jpeg').trim();
    caption = (body.caption ?? '').trim();
    brandName = (body.brandName ?? 'Brand').trim();

    if (!imageBase64) {
      return NextResponse.json(
        { error: 'Please upload or select an image to analyze.' },
        { status: 400 }
      );
    }

    const fallback = analyzeVisualPostLocal({
      brandName,
      caption,
      mimeType,
      byteLength: imageBase64.length,
    });

    const ai = getOptionalGeminiClient();
    if (!ai) {
      return NextResponse.json({ status: 'ok', analysis: fallback });
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
          {
            text: `Analyze this social media visual asset for ${brandName}.\nAccompanying post caption: ${caption || 'None provided'}\nEvaluate visual sentiment (-100 to +100), brand/product visibility level (High, Moderate, Subtle, None), primary visual elements detected, emotional tone, meme or irony subtext, brand safety risk (Low, Moderate, Elevated, High), and a concise executive takeaway for marketing/PR teams.`,
          },
        ],
      },
      config: {
        systemInstruction:
          'You are the Visual & Multimodal Post Intelligence Agent inside PulseTact. Inspect visual composition, lighting, mood, logos/objects, and caption-vs-image irony with precision.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            visualSentiment: { type: Type.STRING },
            score: { type: Type.NUMBER },
            brandVisibility: { type: Type.STRING },
            detectedElements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            emotionalTone: { type: Type.STRING },
            memeOrIronySubtext: { type: Type.STRING },
            brandSafetyRisk: { type: Type.STRING },
            executiveTakeaway: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return NextResponse.json({ status: 'ok', analysis: parsed });
  } catch {
    if (imageBase64) {
      return NextResponse.json({
        status: 'ok',
        analysis: analyzeVisualPostLocal({
          brandName,
          caption,
          mimeType,
          byteLength: imageBase64.length,
        }),
      });
    }
    return NextResponse.json(
      { status: 'error', error: 'Invalid visual analysis payload.' },
      { status: 400 }
    );
  }
}
