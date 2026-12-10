import { NextRequest, NextResponse } from 'next/server';
import { Type, ThinkingLevel } from '@google/genai';
import { getOptionalGeminiClient, GEMINI_MODEL } from '@/lib/gemini';
import { runMultiAgentLocal } from '@/lib/local-intelligence';
import type { AgentId, MultiAgentRunResult } from '@/lib/types';

interface RunAgentsBody {
  brandName?: string;
  industry?: string;
  posts?: string[];
  selectedAgents?: AgentId[];
}

const VALID_AGENTS: AgentId[] = [
  'sentiment',
  'trends',
  'crisis',
  'competitor',
  'geo',
  'strategy',
];

function parseJsonSafe<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw.trim()) as T;
  } catch {
    return fallback;
  }
}

export async function POST(req: NextRequest) {
  let brandName = '';
  let industry = 'Technology & Digital Services';
  let posts: string[] = [];
  let selectedAgents: AgentId[] = VALID_AGENTS;

  try {
    const body = (await req.json()) as RunAgentsBody;
    brandName = (body.brandName ?? '').trim();
    industry = (body.industry ?? '').trim() || 'Technology & Digital Services';
    const rawPosts = Array.isArray(body.posts) ? body.posts : [];
    posts = rawPosts
      .filter((p): p is string => typeof p === 'string')
      .map((p) => p.trim())
      .filter((p) => p.length > 0)
      .slice(0, 25);

    if (!brandName || posts.length === 0) {
      return NextResponse.json(
        { error: 'Please provide a brand name and at least one social media post to analyze.' },
        { status: 400 }
      );
    }

    const requested = Array.isArray(body.selectedAgents) ? body.selectedAgents : VALID_AGENTS;
    selectedAgents = requested.filter((a): a is AgentId => VALID_AGENTS.includes(a));
    if (selectedAgents.length === 0) {
      return NextResponse.json(
        { error: 'Select at least one specialist agent to run.' },
        { status: 400 }
      );
    }

    const ai = getOptionalGeminiClient();
    if (!ai) {
      const localRun = runMultiAgentLocal({ brandName, industry, posts, selectedAgents });
      return NextResponse.json({ status: 'ok', run: localRun });
    }

    const numberedPosts = posts.map((post, idx) => `[${idx + 1}] ${post}`).join('\n');
    const baseContext = `Brand: ${brandName}\nIndustry: ${industry}\nSocial Media Corpus (${posts.length} posts):\n${numberedPosts}`;
    const localFallback = runMultiAgentLocal({ brandName, industry, posts, selectedAgents });

    const result: MultiAgentRunResult = {
      id: `run-${Date.now()}`,
      timestamp: new Date().toISOString(),
      brandName,
      industry,
      postCount: posts.length,
      selectedAgents,
    };

    const parallelTasks: Array<Promise<void>> = [];

    if (selectedAgents.includes('sentiment')) {
      parallelTasks.push(
        ai.models
          .generateContent({
            model: GEMINI_MODEL,
            contents: `Analyze every post for sentiment polarity (-100 to +100), primary human emotion, product/brand aspect, and sarcasm.\n\n${baseContext}`,
            config: {
              systemInstruction:
                'You are the Sentiment & Emotion Forensics Agent inside PulseTact. Be precise, detect irony and sarcasm accurately, and keep summaries concise and grounded in the supplied posts.',
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  overallNetSentiment: { type: Type.NUMBER },
                  positivePct: { type: Type.NUMBER },
                  neutralPct: { type: Type.NUMBER },
                  negativePct: { type: Type.NUMBER },
                  dominantEmotion: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  posts: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        text: { type: Type.STRING },
                        sentiment: { type: Type.STRING },
                        score: { type: Type.NUMBER },
                        emotion: { type: Type.STRING },
                        aspect: { type: Type.STRING },
                        sarcasmDetected: { type: Type.BOOLEAN },
                      },
                    },
                  },
                },
              },
            },
          })
          .then((res) => {
            result.sentimentAgent = parseJsonSafe(res.text, localFallback.sentimentAgent!);
          })
          .catch(() => {
            result.sentimentAgent = localFallback.sentimentAgent;
          })
      );
    }

    if (selectedAgents.includes('trends')) {
      parallelTasks.push(
        ai.models
          .generateContent({
            model: GEMINI_MODEL,
            contents: `Extract 3 to 4 emerging or accelerating themes, assign each a lifecycle stage (Emerging, Accelerating, Peak, Declining) and momentumScore (1-100), and summarize the overarching narrative shift.\n\n${baseContext}`,
            config: {
              systemInstruction:
                'You are the Trend Velocity & Forecasting Agent inside PulseTact. Identify concrete conversation clusters and directional momentum rather than generic labels.',
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  emergingThemes: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        topic: { type: Type.STRING },
                        stage: { type: Type.STRING },
                        momentumScore: { type: Type.NUMBER },
                        rationale: { type: Type.STRING },
                      },
                    },
                  },
                  narrativeShift: { type: Type.STRING },
                },
              },
            },
          })
          .then((res) => {
            result.trendAgent = parseJsonSafe(res.text, localFallback.trendAgent!);
          })
          .catch(() => {
            result.trendAgent = localFallback.trendAgent;
          })
      );
    }

    if (selectedAgents.includes('crisis')) {
      parallelTasks.push(
        ai.models
          .generateContent({
            model: GEMINI_MODEL,
            contents: `Assess reputation risk level (Low, Moderate, Elevated, Critical), whether an anomaly/crisis signal is present, root cause, 3 immediate operational steps, and a calm, ready-to-publish public holding statement.\n\n${baseContext}`,
            config: {
              systemInstruction:
                'You are the Crisis Radar & Anomaly Agent inside PulseTact. Prioritize concrete operational accountability and calm, transparent communications.',
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  riskLevel: { type: Type.STRING },
                  anomalyDetected: { type: Type.BOOLEAN },
                  rootCause: { type: Type.STRING },
                  immediateSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  draftHoldingStatement: { type: Type.STRING },
                },
              },
            },
          })
          .then((res) => {
            result.crisisAgent = parseJsonSafe(res.text, localFallback.crisisAgent!);
          })
          .catch(() => {
            result.crisisAgent = localFallback.crisisAgent;
          })
      );
    }

    if (selectedAgents.includes('competitor')) {
      parallelTasks.push(
        ai.models
          .generateContent({
            model: GEMINI_MODEL,
            contents: `Analyze competitive positioning signals in the corpus: summarize market stance, list 3 observed brand strengths, and identify 3 white-space opportunities against category rivals.\n\n${baseContext}`,
            config: {
              systemInstruction:
                'You are the Competitive Share-of-Voice Agent inside PulseTact. Focus on actionable market differentiation and unserved buyer frustrations.',
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  positioningSummary: { type: Type.STRING },
                  strengths: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  whiteSpaceOpportunities: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
              },
            },
          })
          .then((res) => {
            result.competitorAgent = parseJsonSafe(res.text, localFallback.competitorAgent!);
          })
          .catch(() => {
            result.competitorAgent = localFallback.competitorAgent;
          })
      );
    }

    if (selectedAgents.includes('geo')) {
      parallelTasks.push(
        ai.models
          .generateContent({
            model: GEMINI_MODEL,
            contents: `Evaluate how generative search engines (Gemini, ChatGPT, Perplexity) would interpret these public brand narratives. Score aiCitationReadiness (0-100), write entity clarity notes, suggest 3 high-intent AI search queries to target, and give 3 concrete Schema.org / GEO content recommendations.\n\n${baseContext}`,
            config: {
              systemInstruction:
                'You are the GEO & AI Answer Visibility Agent inside PulseTact. Focus on structured entity authority, verifiable claims, and generative answer engine citations.',
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  aiCitationReadiness: { type: Type.NUMBER },
                  entityClarityNotes: { type: Type.STRING },
                  recommendedQueries: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  schemaRecommendations: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
              },
            },
          })
          .then((res) => {
            result.geoAgent = parseJsonSafe(res.text, localFallback.geoAgent!);
          })
          .catch(() => {
            result.geoAgent = localFallback.geoAgent;
          })
      );
    }

    await Promise.all(parallelTasks);

    if (selectedAgents.includes('strategy')) {
      const specialistSummary = JSON.stringify({
        sentiment: result.sentimentAgent?.summary,
        netSentiment: result.sentimentAgent?.overallNetSentiment,
        narrativeShift: result.trendAgent?.narrativeShift,
        crisisRisk: result.crisisAgent?.riskLevel,
        crisisRootCause: result.crisisAgent?.rootCause,
        competitorPositioning: result.competitorAgent?.positioningSummary,
        geoReadiness: result.geoAgent?.aiCitationReadiness,
      });

      try {
        const strategyRes = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Synthesize an executive briefing for ${brandName} (${industry}) based on the social corpus and upstream specialist agent findings.\n\nUpstream Agent Findings:\n${specialistSummary}\n\nRaw Posts:\n${numberedPosts}`,
          config: {
            systemInstruction:
              'You are the Executive Synthesis & Action Agent inside PulseTact. Deliver a crisp executive summary and 3 to 4 prioritized actions (P1, P2, P3) with clear department owners and measurable expected impact.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                executiveSummary: { type: Type.STRING },
                prioritizedActions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      priority: { type: Type.STRING },
                      owner: { type: Type.STRING },
                      action: { type: Type.STRING },
                      expectedImpact: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        });

        result.strategyAgent = parseJsonSafe(strategyRes.text, localFallback.strategyAgent!);
      } catch {
        result.strategyAgent = localFallback.strategyAgent;
      }
    }

    return NextResponse.json({ status: 'ok', run: result });
  } catch {
    if (brandName && posts.length > 0) {
      const fallback = runMultiAgentLocal({ brandName, industry, posts, selectedAgents });
      return NextResponse.json({ status: 'ok', run: fallback });
    }
    return NextResponse.json(
      { status: 'error', error: 'Invalid request payload.' },
      { status: 400 }
    );
  }
}
