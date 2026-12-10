import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getOptionalGeminiClient, GEMINI_MODEL } from '@/lib/gemini';
import { analyzeMultilingualLocal } from '@/lib/local-intelligence';

export async function POST(req: NextRequest) {
  let text = '';
  let brandName = 'Brand';
  let languageHint = 'Auto-detect';

  try {
    const body = (await req.json()) as {
      text?: string;
      brandName?: string;
      languageHint?: string;
    };

    text = (body.text ?? '').trim();
    brandName = (body.brandName ?? 'Brand').trim();
    languageHint = (body.languageHint ?? 'Auto-detect').trim();

    if (!text) {
      return NextResponse.json(
        { error: 'Enter a social media post in any language or dialect to analyze.' },
        { status: 400 }
      );
    }

    const fallback = analyzeMultilingualLocal({ text, brandName, languageHint });
    const ai = getOptionalGeminiClient();
    if (!ai) {
      return NextResponse.json({ status: 'ok', result: fallback });
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Analyze this multilingual or slang-heavy social media post about ${brandName}.\nLanguage/Dialect Hint: ${languageHint}\nPost: "${text}"\n\nReturn the detected language, dialect/register, literal English translation, true cultural intent (accounting for slang, code-switching, or irony), sentiment (Positive, Neutral, Negative, Mixed), polarity score (-100 to +100), primary emotion, decoded slang/idiom terms, and a brief brand nuance recommendation.`,
      config: {
        systemInstruction:
          'You are the Multilingual & Cultural Slang Forensics Agent inside PulseTact. You specialize in code-switching (Roman Urdu, Arabic dialects, LatAm Spanish, Gen-Z English irony, European languages) so brands never misclassify cultural expressions.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedLanguage: { type: Type.STRING },
            dialectOrRegister: { type: Type.STRING },
            literalTranslation: { type: Type.STRING },
            culturalIntent: { type: Type.STRING },
            sentiment: { type: Type.STRING },
            score: { type: Type.NUMBER },
            emotion: { type: Type.STRING },
            slangDecoded: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                },
              },
            },
            brandRiskNote: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return NextResponse.json({ status: 'ok', result: parsed });
  } catch {
    if (text) {
      return NextResponse.json({
        status: 'ok',
        result: analyzeMultilingualLocal({ text, brandName, languageHint }),
      });
    }
    return NextResponse.json(
      { status: 'error', error: 'Invalid multilingual request payload.' },
      { status: 400 }
    );
  }
}
