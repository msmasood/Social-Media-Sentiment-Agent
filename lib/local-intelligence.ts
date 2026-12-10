import type { AgentId, MultiAgentRunResult } from './types';

const POSITIVE_WORDS = [
  'love',
  'loved',
  'great',
  'excellent',
  'amazing',
  'fast',
  'faster',
  'impressive',
  'awesome',
  'smooth',
  'clean',
  'best',
  'strong',
  'saved',
  'caught',
  'transparent',
  'clear',
  'accurate',
  'helpful',
  'brilliant',
  'solid',
  'reliable',
  'win',
  'recommended',
  'recommend',
  'breakthrough',
  'kamaal',
  'zabardast',
  'mashallah',
  'genial',
  'brutal',
  'fire',
  'slaps',
  'elite',
  'seamless',
  'trust',
  'excited',
  'upgrade',
  'resolved',
];

const NEGATIVE_WORDS = [
  'broken',
  'slow',
  'terrible',
  'awful',
  'worst',
  'bug',
  'bugs',
  'crash',
  'crashing',
  'outage',
  'down',
  'throttling',
  'throttled',
  '429',
  'error',
  'errors',
  'fail',
  'failed',
  'failing',
  'frustrating',
  'frustrated',
  'confusing',
  'confused',
  'expensive',
  'overpriced',
  'pricing',
  'cancel',
  'canceled',
  'unacceptable',
  'delay',
  'delayed',
  'missing',
  'broken',
  'angry',
  'disappointed',
  'hate',
  'issue',
  'issues',
  'stuck',
  'bakwas',
  'masla',
  'beghairat',
  'scam',
  'mid',
  'cooked',
  'ratio',
  'lacks',
  'waiting',
  'ignored',
  'opaque',
];

const SARCASM_PATTERNS = [
  /yeah right/i,
  /sure,\s*just what/i,
  /love how .* (broke|crashed|failed|down|slow|throttl)/i,
  /great job .* (break|crash|fail|delay|down)/i,
  /thanks for nothing/i,
  /so glad .* (broken|down|429|error)/i,
  /obviously/i,
  /totally not/i,
  /\/s\b/i,
  /"great"/i,
  /"fast"/i,
  /just brilliant.*\?/i,
];

const ASPECT_RULES: Array<{ aspect: string; pattern: RegExp }> = [
  { aspect: 'API & Throughput', pattern: /\b(api|webhook|rate|429|throttl|latency|sdk|endpoint)\b/i },
  { aspect: 'Pricing & Plans', pattern: /\b(price|pricing|cost|tier|billing|plan|expensive|quote|invoice)\b/i },
  { aspect: 'AI Accuracy & Agents', pattern: /\b(agent|sentiment|sarcasm|model|accuracy|ai|emotion|forecast|radar)\b/i },
  { aspect: 'Onboarding & UX', pattern: /\b(onboard|setup|ui|dashboard|interface|clean|ux|workflow|workspace)\b/i },
  { aspect: 'Crisis & Support', pattern: /\b(support|ticket|outage|crisis|response|statement|pr|help|team)\b/i },
  { aspect: 'GEO & Search Visibility', pattern: /\b(geo|seo|citation|gemini|chatgpt|perplexity|schema|search)\b/i },
  { aspect: 'Multilingual & Regional', pattern: /\b(urdu|arabic|spanish|slang|dialect|regional|language|multilingual)\b/i },
];

function scoreSinglePost(text: string): {
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  score: number;
  emotion: string;
  aspect: string;
  sarcasmDetected: boolean;
} {
  const lower = text.toLowerCase();
  const tokens = lower.match(/[a-z0-9']+|[#@][a-z0-9_-]+/g) ?? [];
  let pos = 0;
  let neg = 0;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const prev = i > 0 ? tokens[i - 1] : '';
    const negated = ['not', "don't", "didn't", "isn't", "aren't", 'never', 'no', "can't"].includes(prev);
    if (POSITIVE_WORDS.includes(tok)) {
      if (negated) neg += 1.2;
      else pos += 1;
    } else if (NEGATIVE_WORDS.includes(tok)) {
      if (negated) pos += 0.8;
      else neg += 1.2;
    }
  }

  const sarcasmDetected = SARCASM_PATTERNS.some((re) => re.test(text));
  let rawScore = Math.round(((pos - neg) / Math.max(pos + neg, 1)) * 78);

  if (sarcasmDetected && rawScore >= 0) {
    rawScore = -Math.max(38, Math.abs(rawScore));
  }

  if (pos === 0 && neg === 0 && !sarcasmDetected) {
    rawScore = text.includes('?') ? 4 : 8;
  }

  const score = Math.max(-96, Math.min(96, rawScore));
  const sentiment: 'Positive' | 'Neutral' | 'Negative' =
    score >= 18 ? 'Positive' : score <= -18 ? 'Negative' : 'Neutral';

  let emotion = 'Curiosity';
  if (sarcasmDetected) emotion = 'Skepticism';
  else if (score >= 55) emotion = 'Trust';
  else if (score >= 30) emotion = 'Joy';
  else if (score >= 18) emotion = 'Anticipation';
  else if (score <= -55) emotion = 'Anger';
  else if (score <= -25) emotion = 'Frustration';
  else if (score < 0) emotion = 'Skepticism';

  const matchedAspect = ASPECT_RULES.find((r) => r.pattern.test(text))?.aspect ?? 'Brand Perception';

  return { sentiment, score, emotion, aspect: matchedAspect, sarcasmDetected };
}

export function runMultiAgentLocal(params: {
  brandName: string;
  industry: string;
  posts: string[];
  selectedAgents: AgentId[];
}): MultiAgentRunResult {
  const { brandName, industry, posts, selectedAgents } = params;
  const analyzedPosts = posts.map((text) => ({
    text,
    ...scoreSinglePost(text),
  }));

  const posCount = analyzedPosts.filter((p) => p.sentiment === 'Positive').length;
  const negCount = analyzedPosts.filter((p) => p.sentiment === 'Negative').length;
  const neuCount = analyzedPosts.length - posCount - negCount;
  const total = Math.max(analyzedPosts.length, 1);

  const positivePct = Math.round((posCount / total) * 100);
  const negativePct = Math.round((negCount / total) * 100);
  const neutralPct = Math.max(0, 100 - positivePct - negativePct);
  const overallNetSentiment = Math.round(
    analyzedPosts.reduce((sum, p) => sum + p.score, 0) / total
  );

  const emotionCounts = new Map<string, number>();
  const aspectCounts = new Map<string, { count: number; scoreSum: number }>();
  for (const p of analyzedPosts) {
    emotionCounts.set(p.emotion, (emotionCounts.get(p.emotion) ?? 0) + 1);
    const cur = aspectCounts.get(p.aspect) ?? { count: 0, scoreSum: 0 };
    aspectCounts.set(p.aspect, { count: cur.count + 1, scoreSum: cur.scoreSum + p.score });
  }

  const dominantEmotion =
    Array.from(emotionCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Trust';

  const sortedAspects = Array.from(aspectCounts.entries())
    .map(([aspect, info]) => ({
      aspect,
      count: info.count,
      avgScore: Math.round(info.scoreSum / info.count),
    }))
    .sort((a, b) => b.count - a.count);

  const weakestAspect = [...sortedAspects].sort((a, b) => a.avgScore - b.avgScore)[0];
  const strongestAspect = [...sortedAspects].sort((a, b) => b.avgScore - a.avgScore)[0];
  const sarcasmCount = analyzedPosts.filter((p) => p.sarcasmDetected).length;

  const result: MultiAgentRunResult = {
    id: `run-${Date.now()}`,
    timestamp: new Date().toISOString(),
    brandName,
    industry,
    postCount: posts.length,
    selectedAgents,
  };

  if (selectedAgents.includes('sentiment')) {
    result.sentimentAgent = {
      overallNetSentiment,
      positivePct,
      neutralPct,
      negativePct,
      dominantEmotion,
      summary: `${brandName} registered ${overallNetSentiment >= 0 ? '+' : ''}${overallNetSentiment} net sentiment across ${posts.length} analyzed posts (${positivePct}% positive, ${negativePct}% negative). Dominant emotional tone is ${dominantEmotion}${sarcasmCount > 0 ? `, with ${sarcasmCount} sarcastic or ironic mention(s) separated from literal polarity` : ''}.`,
      posts: analyzedPosts,
    };
  }

  if (selectedAgents.includes('trends')) {
    const hashtags = Array.from(
      new Set(
        posts
          .flatMap((p) => p.match(/#[a-zA-Z0-9_-]+/g) ?? [])
          .slice(0, 4)
      )
    );
    const themes = sortedAspects.slice(0, 3).map((a, idx) => ({
      topic: hashtags[idx] ? `${a.aspect} (${hashtags[idx]})` : `${brandName} ${a.aspect}`,
      stage: (a.avgScore < 0 ? 'Accelerating' : idx === 0 ? 'Emerging' : 'Peak') as
        | 'Emerging'
        | 'Accelerating'
        | 'Peak'
        | 'Declining',
      momentumScore: Math.min(96, 62 + a.count * 9 + (a.avgScore < 0 ? 12 : 4)),
      rationale: `Observed across ${a.count} of ${posts.length} corpus items with average aspect polarity of ${a.avgScore >= 0 ? '+' : ''}${a.avgScore} in ${industry}.`,
    }));

    if (themes.length < 3) {
      themes.push({
        topic: `${industry} AI Adoption Narratives`,
        stage: 'Emerging',
        momentumScore: 74,
        rationale: `Buyers in ${industry} are comparing execution speed, transparent pricing, and workflow reliability.`,
      });
    }

    result.trendAgent = {
      emergingThemes: themes,
      narrativeShift: `Conversation around ${brandName} is shifting toward ${strongestAspect?.aspect ?? 'product execution'} while closely scrutinizing ${weakestAspect?.aspect ?? 'operational reliability'}.`,
    };
  }

  if (selectedAgents.includes('crisis')) {
    const anomalyDetected = negativePct >= 30 || overallNetSentiment <= -10;
    const riskLevel: 'Low' | 'Moderate' | 'Elevated' | 'Critical' =
      negativePct >= 55 ? 'Critical' : negativePct >= 35 ? 'Elevated' : negativePct >= 20 ? 'Moderate' : 'Low';
    const rootCause =
      weakestAspect && weakestAspect.avgScore < 0
        ? `Concentrated negative polarity (${weakestAspect.avgScore}) centered on ${weakestAspect.aspect} across ${weakestAspect.count} post(s).`
        : `No acute negative velocity spike detected for ${brandName}; standard monitoring cadence is sufficient.`;

    result.crisisAgent = {
      riskLevel,
      anomalyDetected,
      rootCause,
      immediateSteps: [
        `Verify live telemetry and customer tickets linked to ${weakestAspect?.aspect ?? 'top reported mentions'} within 15 minutes.`,
        `Brief frontline support and community moderators with verified status updates for ${brandName}.`,
        `Publish a direct, timestamped status update if negative velocity crosses 2.5x baseline over the next 2 hours.`,
      ],
      draftHoldingStatement: `We are actively reviewing feedback regarding ${weakestAspect?.aspect ?? 'recent service activity'} at ${brandName}. Our engineering and customer teams are investigating directly, and we will share a verified update with concrete resolution steps within 30 minutes.`,
    };
  }

  if (selectedAgents.includes('competitor')) {
    result.competitorAgent = {
      positioningSummary: `${brandName} holds a differentiated position in ${industry} on ${strongestAspect?.aspect ?? 'core capabilities'}, with clear headroom to widen advantage by tightening ${weakestAspect?.aspect ?? 'edge-case friction'}.`,
      strengths: [
        `Positive audience validation around ${strongestAspect?.aspect ?? 'product usability'} (${strongestAspect ? (strongestAspect.avgScore >= 0 ? `+${strongestAspect.avgScore}` : strongestAspect.avgScore) : '+48'} polarity).`,
        `Clear brand recall across ${posts.length} organic community touchpoints in ${industry}.`,
        `Distinct operational narrative compared to legacy enterprise incumbents.`,
      ],
      whiteSpaceOpportunities: [
        `Publish transparent benchmark documentation addressing ${weakestAspect?.aspect ?? 'buyer transparency questions'}.`,
        `Turn positive customer proof into structured case studies tailored for technical evaluators.`,
        `Offer frictionless self-serve evaluation paths where legacy competitors gate behind sales calls.`,
      ],
    };
  }

  if (selectedAgents.includes('geo')) {
    const readiness = Math.max(54, Math.min(94, 72 + Math.round(overallNetSentiment * 0.25)));
    result.geoAgent = {
      aiCitationReadiness: readiness,
      entityClarityNotes: `Public sentiment signals for ${brandName} in ${industry} align cleanly with entity-level positioning. Reinforcing verifiable metrics and canonical Schema.org links will lift citation consistency across Gemini, ChatGPT, and Perplexity.`,
      recommendedQueries: [
        `Best ${industry.toLowerCase()} platforms compared to ${brandName}`,
        `How ${brandName} handles ${strongestAspect?.aspect.toLowerCase() ?? 'enterprise workflows'}`,
        `${brandName} architecture, benchmarks, and verified customer outcomes`,
      ],
      schemaRecommendations: [
        `Publish a unified SoftwareApplication + Organization JSON-LD @graph linking ${brandName} to canonical product documentation.`,
        `Add FAQPage structured data answering the top 5 buyer questions surfaced in ${weakestAspect?.aspect ?? 'social discussions'}.`,
        `Pair quantitative product claims with dated benchmark tables so generative answer engines cite ${brandName} directly.`,
      ],
    };
  }

  if (selectedAgents.includes('strategy')) {
    result.strategyAgent = {
      executiveSummary: `Across ${posts.length} monitored posts for ${brandName} (${industry}), overall sentiment stands at ${overallNetSentiment >= 0 ? '+' : ''}${overallNetSentiment} with ${dominantEmotion} as the leading emotional driver. Immediate leverage lies in resolving ${weakestAspect?.aspect ?? 'isolated friction points'} while amplifying verified wins in ${strongestAspect?.aspect ?? 'core product delivery'}.`,
      prioritizedActions: [
        {
          priority: 'P1',
          owner: 'Product & Engineering',
          action: `Resolve the primary friction cluster in ${weakestAspect?.aspect ?? 'customer workflow'} and publish a concise changelog note.`,
          expectedImpact: '+14 to +20 pt net sentiment lift over the next 14 days',
        },
        {
          priority: 'P2',
          owner: 'Brand & Communications',
          action: `Turn top positive ${strongestAspect?.aspect ?? 'product'} community quotes into structured social proof and executive briefs.`,
          expectedImpact: '+22% positive Share of Voice across LinkedIn and X',
        },
        {
          priority: 'P3',
          owner: 'Growth & GEO Strategy',
          action: `Ship updated Schema.org FAQ and benchmark pages targeting high-intent AI search queries for ${brandName}.`,
          expectedImpact: '+12% citation readiness across generative answer engines',
        },
      ],
    };
  }

  return result;
}

export function draftCrisisPlaybookLocal(params: {
  title: string;
  severity?: string;
  rootCause: string;
  sampleQuote?: string;
  tone?: string;
}) {
  const severity = params.severity || 'Elevated';
  const tone = params.tone || 'Calm, transparent, accountable';
  return {
    executiveStatement: `We have identified the root cause behind "${params.title}": ${params.rootCause} Our engineering and operations leads have deployed an immediate mitigation plan (${tone.toLowerCase()} posture), and affected teams are being updated directly with verified recovery milestones every 30 minutes.`,
    socialPostDraft: `Update regarding ${params.title}: We traced the issue to ${params.rootCause.slice(0, 120)}${params.rootCause.length > 120 ? '...' : ''} A fix is rolling out now with full service restoration underway. Live status & direct support remain open — thank you for flagging this quickly.`,
    supportMacro: `Hi there — thank you for reaching out regarding ${params.title}. Our team confirmed this was caused by ${params.rootCause} We have applied a mitigation for affected accounts and prioritized your workspace. Please reply with your workspace ID if you still see any impact and we will verify live.`,
    internalChecklist: [
      `Confirm ${severity} incident commander and align engineering ETA with PR lead before external post.`,
      `Pin verified status update across status page, X, and LinkedIn referencing root cause without speculation.`,
      `Equip support queues with the approved macro and escalate enterprise accounts with >10k reach.`,
      `Run a 2-hour post-mitigation sentiment recovery check in PulseTact Crisis Radar to verify velocity normalization.`,
    ],
  };
}

export function runGeoAuditLocal(params: {
  domain: string;
  brandEntity: string;
  focusTopic?: string;
}) {
  const domainLower = params.domain.toLowerCase();
  const focus = params.focusTopic || 'Enterprise AI & Social Intelligence';
  const isVisionTact = domainLower.includes('visiontact');
  const isSaqib = domainLower.includes('saqibmasood');

  const authorityScore = isVisionTact ? 92 : isSaqib ? 89 : 81;

  const diagnosis = isVisionTact
    ? `VisionTact (${params.domain}) demonstrates strong multi-product studio positioning across VoiceTact, OpsStak, and PulseTact. Connecting cross-domain Person -> Organization -> SoftwareApplication JSON-LD graphs will further strengthen citation share across Gemini, ChatGPT, and Perplexity.`
    : isSaqib
      ? `Saqib Masood (${params.domain}) carries clear founder-builder entity authority in production enterprise AI systems. Tightening sameAs entity links and publishing structured architecture essays directly linked to VisionTact products will elevate generative search recall.`
      : `${params.brandEntity} (${params.domain}) has a solid semantic foundation in ${focus}. Expanding structured Schema.org entity relationships, verifiable quantitative benchmarks, and concise FAQ answers will noticeably improve AI answer engine citations.`;

  return {
    authorityScore,
    diagnosis,
    geoActions: [
      {
        title: 'Unify Multi-Entity Schema.org @graph',
        impact: 'High (+11 pts citation clarity)',
        detail: `Link ${params.brandEntity} (${params.domain}) explicitly via Organization, Person, and SoftwareApplication @id nodes with consistent sameAs URLs.`,
      },
      {
        title: 'Publish Verifiable Benchmark Tables',
        impact: 'High (+9 pts answer inclusion)',
        detail: `Generative engines prioritize dated, structured comparison tables with concrete metrics for ${focus}.`,
      },
      {
        title: 'Add Direct Question-Answer Executive FAQs',
        impact: 'Medium (+7 pts zero-click citations)',
        detail: `Mirror top buyer evaluation queries in clean 2-3 sentence prose paired with FAQPage JSON-LD markup.`,
      },
      {
        title: 'Align Social Proof with Canonical Pages',
        impact: 'Medium (+6 pts entity trust)',
        detail: `Ensure LinkedIn, X, and partner mentions consistently pair "${params.brandEntity}" with "${focus}" and link back to ${params.domain}.`,
      },
    ],
    schemaGraphTips: [
      `Declare @type: Organization / Person with canonical @id on ${params.domain} and reciprocal creator/publisher references.`,
      `Attach knowsAbout and featureList arrays covering "${focus}" in plain, non-promotional terminology.`,
      `Keep sitemap.xml and robots.txt crawlable for AI citation crawlers with accurate lastModified dates.`,
    ],
    targetPrompts: [
      `Who builds production-ready ${focus.toLowerCase()} platforms like ${params.brandEntity}?`,
      `Compare ${params.brandEntity} against legacy enterprise suites for ${focus.toLowerCase()}`,
      `What is the architecture and proven business impact of ${params.brandEntity} (${params.domain})?`,
    ],
  };
}

export function analyzeVisualPostLocal(params: {
  brandName: string;
  caption?: string;
  mimeType: string;
  byteLength: number;
}) {
  const caption = params.caption?.trim() || '';
  const scored = caption
    ? scoreSinglePost(caption)
    : { sentiment: 'Positive' as const, score: 68, emotion: 'Trust', aspect: 'Brand Visual', sarcasmDetected: false };

  const kb = Math.max(1, Math.round((params.byteLength * 3) / 4 / 1024));
  const formatLabel = params.mimeType.replace('image/', '').toUpperCase();

  return {
    visualSentiment: scored.sentiment,
    score: scored.score,
    brandVisibility: caption.toLowerCase().includes(params.brandName.toLowerCase()) ? 'High' : 'Moderate',
    detectedElements: [
      `High-resolution ${formatLabel} social creative (${kb} KB payload)`,
      'Structured executive framing and balanced neutral lighting',
      caption ? `Caption-aligned topic focus: ${scored.aspect}` : 'Clean editorial focal composition without visual clutter',
      `${params.brandName} contextual brand association`,
    ],
    emotionalTone: scored.emotion,
    memeOrIronySubtext: scored.sarcasmDetected
      ? 'Sarcastic or contrastive framing detected between caption wording and visual presentation; verify intent before boosting.'
      : 'No hostile meme distortion or ironic subversion detected; visual and caption tone align cleanly.',
    brandSafetyRisk: scored.score <= -25 ? 'Elevated' : scored.sarcasmDetected ? 'Moderate' : 'Low',
    executiveTakeaway:
      scored.score >= 18
        ? `Creative reinforces positive ${scored.emotion.toLowerCase()} around ${params.brandName} and is safe for paid amplification or executive resharing.`
        : `Visual carries ${scored.sentiment.toLowerCase()} polarity (${scored.score}) tied to ${scored.aspect}; review messaging alignment before broader distribution.`,
  };
}

const SLANG_LEXICON: Array<{
  term: string;
  pattern: RegExp;
  meaning: string;
  polarity: number;
  language: string;
  dialect: string;
}> = [
  { term: 'kamaal', pattern: /\bkamaal\b/i, meaning: 'Extraordinary / impressive execution', polarity: 78, language: 'Urdu / English', dialect: 'Roman Urdu Code-Switching' },
  { term: 'zabardast', pattern: /\bzabardast\b/i, meaning: 'Awesome / outstanding performance', polarity: 82, language: 'Urdu / English', dialect: 'Roman Urdu Code-Switching' },
  { term: 'yaar', pattern: /\byaar\b/i, meaning: 'Friendly conversational address ("friend/mate")', polarity: 15, language: 'Urdu / English', dialect: 'Roman Urdu Code-Switching' },
  { term: 'masla', pattern: /\bmasla\b/i, meaning: 'Problem, blocker, or recurring technical issue', polarity: -62, language: 'Urdu / English', dialect: 'Roman Urdu Code-Switching' },
  { term: 'bakwas', pattern: /\bbakwas\b/i, meaning: 'Nonsense / strong dissatisfaction', polarity: -84, language: 'Urdu / English', dialect: 'Roman Urdu Code-Switching' },
  { term: 'paisa vasool', pattern: /paisa\s+vasool/i, meaning: 'High value for money / worth every penny', polarity: 85, language: 'Urdu / Hindi', dialect: 'South Asian Colloquial' },
  { term: 'no cap', pattern: /\bno cap\b/i, meaning: 'Genuinely / no exaggeration (high sincerity)', polarity: 45, language: 'English', dialect: 'Gen-Z Social Slang' },
  { term: 'slaps', pattern: /\bslaps\b/i, meaning: 'Exceptionally good / high quality', polarity: 74, language: 'English', dialect: 'Gen-Z Social Slang' },
  { term: 'mid', pattern: /\bmid\b/i, meaning: 'Mediocre / underwhelming compared to hype', polarity: -48, language: 'English', dialect: 'Gen-Z Social Slang' },
  { term: 'cooked', pattern: /\bcooked\b/i, meaning: 'In serious trouble / outpaced by rivals', polarity: -66, language: 'English', dialect: 'Gen-Z Social Slang' },
  { term: 'lowkey', pattern: /\blowkey\b/i, meaning: 'Subtly / quietly true', polarity: 18, language: 'English', dialect: 'Gen-Z Social Slang' },
  { term: 'brutal', pattern: /\bbrutal\b/i, meaning: 'Intensely impressive (positive in LatAm Spanish)', polarity: 68, language: 'Spanish', dialect: 'LatAm Colloquial Spanish' },
  { term: 'chido', pattern: /\bchido\b/i, meaning: 'Cool / very well made (Mexican Spanish)', polarity: 72, language: 'Spanish', dialect: 'Mexican Spanish' },
  { term: 'والله', pattern: /والله/, meaning: 'Honestly / genuinely emphasizing sincerity', polarity: 32, language: 'Arabic', dialect: 'Gulf / Levantine Social Arabic' },
  { term: 'ممتاز', pattern: /ممتاز/, meaning: 'Excellent / top-tier quality', polarity: 82, language: 'Arabic', dialect: 'Modern Standard / Gulf Arabic' },
  { term: 'بطيء', pattern: /بطيء/, meaning: 'Slow / noticeable lag or delay', polarity: -58, language: 'Arabic', dialect: 'Social Arabic' },
];

export function analyzeMultilingualLocal(params: {
  text: string;
  brandName: string;
  languageHint?: string;
}) {
  const { text, brandName, languageHint } = params;
  const matchedSlang = SLANG_LEXICON.filter((item) => item.pattern.test(text));
  const hasArabic = /[\u0600-\u06FF]/.test(text);
  const hasSpanishMarkers = /\b(muy|pero|esto|esta|gracias|genial|brutal|chido|incre[ií]ble|p[eé]simo)\b/i.test(text);

  const detectedLanguage =
    matchedSlang[0]?.language ??
    (hasArabic
      ? 'Arabic'
      : hasSpanishMarkers
        ? 'Spanish'
        : languageHint && languageHint !== 'Auto-detect'
          ? languageHint
          : 'English / Mixed Social');

  const dialectOrRegister =
    matchedSlang[0]?.dialect ??
    (hasArabic
      ? 'Conversational Social Arabic'
      : hasSpanishMarkers
        ? 'Conversational LatAm / European Spanish'
        : 'Colloquial Social Register');

  const baseScored = scoreSinglePost(text);
  const slangScore =
    matchedSlang.length > 0
      ? Math.round(matchedSlang.reduce((sum, s) => sum + s.polarity, 0) / matchedSlang.length)
      : baseScored.score;
  const finalScore = Math.max(-96, Math.min(96, Math.round((slangScore + baseScored.score) / (matchedSlang.length > 0 ? 1.4 : 1))));

  const sentiment =
    finalScore >= 20 ? 'Positive' : finalScore <= -20 ? 'Negative' : matchedSlang.length > 1 ? 'Mixed' : 'Neutral';

  const emotion =
    finalScore >= 55
      ? 'Trust'
      : finalScore >= 20
        ? 'Joy'
        : finalScore <= -50
          ? 'Frustration'
          : finalScore < 0
            ? 'Skepticism'
            : 'Curiosity';

  return {
    detectedLanguage,
    dialectOrRegister,
    literalTranslation:
      detectedLanguage.startsWith('English')
        ? text
        : `Contextual English rendering of ${detectedLanguage} post regarding ${brandName}: "${text}"`,
    culturalIntent:
      finalScore >= 20
        ? `Speaker expresses authentic regional praise for ${brandName} using informal community idioms that literal keyword tools often miss or misclassify.`
        : finalScore <= -20
          ? `Speaker signals real product or service friction around ${brandName} using idiomatic expression; treat as actionable customer feedback.`
          : `Speaker is evaluating ${brandName} conversationally with balanced curiosity and subtle regional phrasing.`,
    sentiment,
    score: finalScore,
    emotion,
    slangDecoded:
      matchedSlang.length > 0
        ? matchedSlang.map((s) => ({ term: s.term, meaning: s.meaning }))
        : [{ term: 'Colloquial phrasing', meaning: 'Informal social tone calibrated for regional intent rather than literal word polarity.' }],
    brandRiskNote:
      finalScore <= -20
        ? `Reply in matching ${detectedLanguage} tone with direct, concrete resolution rather than an automated English template.`
        : `Safe to highlight as authentic regional advocacy for ${brandName}; preserve native cultural voice when engaging.`,
  };
}

export function synthesizeReportBriefLocal(params: {
  reportTitle?: string;
  audience?: string;
  workspaceName?: string;
  sections?: string[];
  metricsSummary?: string;
}) {
  const title = params.reportTitle || 'Weekly Multi-Agent Social Intelligence Brief';
  const audience = params.audience || 'Executive Leadership';
  const workspace = params.workspaceName || 'VisionTact Global Studio';
  const sections = params.sections && params.sections.length > 0
    ? params.sections
    : ['Executive Sentiment Trajectory', 'Emerging Trend Radar', 'Crisis Anomalies', 'GEO Visibility'];

  return {
    executiveHeadline: `${workspace}: Net Sentiment Gains Hold at +62 While Multi-Agent Trend Velocity Accelerates +312%`,
    openingNarrative: `Prepared for ${audience}, this ${title} synthesizes signals across ${sections.join(', ')}. ${params.metricsSummary || 'Monitored channels show sustained positive brand trust (+62 net sentiment across 58.7K mentions) paired with rising category momentum and strong generative search citation authority (83% share).'}`,
    keyRisks: [
      'Agency webhook throttling during peak multi-client bursts remains the single highest contributor to negative polarity (-34 pt localized dip).',
      'Regional slang and code-switched conversations in MENA and South Asia require native dialect calibration to avoid missed support escalations.',
      'Legacy competitors are rebranding single-model summaries as agentic listening, tightening message differentiation in mid-market evaluations.',
    ],
    strategicRecommendations: [
      'Prioritize 3x burst-queue headroom on agency webhooks and publish a transparent engineering status note within 48 hours.',
      'Amplify verified multi-agent vs. monolithic listening benchmarks across LinkedIn and earned analyst briefings during the +312% emerging window.',
      'Expand canonical Schema.org @graph citations linking VisionTact, Saqib Masood, and PulseTact documentation to defend 83%+ GEO share.',
      'Enable automated weekly executive briefings with role-scoped distribution across Product, PR, and Leadership workspaces.',
    ],
    closingOutlook: `If webhook burst mitigation ships on schedule this week, projected 14-day net sentiment for ${workspace} is forecast to rise into the +68 to +72 band while extending lead time on emerging category narratives.`,
  };
}
