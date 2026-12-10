export type AgentId =
  | 'sentiment'
  | 'trends'
  | 'crisis'
  | 'competitor'
  | 'geo'
  | 'strategy';

export type SocialChannel = 'X' | 'LinkedIn' | 'Reddit' | 'YouTube' | 'News';

export type EmotionLabel =
  | 'Joy'
  | 'Trust'
  | 'Anticipation'
  | 'Curiosity'
  | 'Skepticism'
  | 'Frustration'
  | 'Anger'
  | 'Fear';

export type TrendLifecycle = 'Emerging' | 'Accelerating' | 'Peak' | 'Declining';

export type CrisisSeverity = 'Critical' | 'Elevated' | 'Watch';

export type CrisisStatus = 'Investigating' | 'Mitigating' | 'Resolved';

export interface DemoAccount {
  id: string;
  name: string;
  role: string;
  organization: string;
  email: string;
  password: string;
  focus: string;
  initials: string;
}

export interface TimelinePoint {
  date: string;
  netSentiment: number;
  positive: number;
  neutral: number;
  negative: number;
  volume: number;
}

export interface EmotionMetric {
  emotion: EmotionLabel;
  share: number;
  delta: number;
  polarity: 'Positive' | 'Neutral' | 'Negative';
}

export interface AspectSentiment {
  aspect: string;
  score: number;
  mentions: number;
  positiveShare: number;
  negativeShare: number;
  keyDriver: string;
}

export interface SocialMention {
  id: string;
  author: string;
  handle: string;
  channel: SocialChannel;
  followers: number;
  timestamp: string;
  text: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  score: number; // -100 to +100
  emotion: EmotionLabel;
  aspect: string;
  sarcasmDetected: boolean;
  engagement: number;
}

export interface TrendCluster {
  id: string;
  topic: string;
  hashtag: string;
  lifecycle: TrendLifecycle;
  velocityPct: number;
  mentions24h: number;
  netSentiment: number;
  projectedPeak: string;
  leadChannel: SocialChannel;
  summary: string;
}

export interface CrisisAlert {
  id: string;
  title: string;
  severity: CrisisSeverity;
  status: CrisisStatus;
  detectedAt: string;
  sentimentDrop: number;
  velocityMultiplier: number;
  affectedChannels: SocialChannel[];
  rootCause: string;
  sampleQuote: string;
  recommendedAction: string;
}

export interface CompetitorBenchmark {
  id: string;
  name: string;
  isPrimary?: boolean;
  shareOfVoice: number;
  netSentiment: number;
  mentions30d: number;
  positivePct: number;
  engagementRate: number;
  topTheme: string;
  vulnerability: string;
}

export interface GeoVisibilityMetric {
  id: string;
  query: string;
  engine: 'ChatGPT' | 'Gemini' | 'Perplexity' | 'AI Overviews';
  cited: boolean;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  rankPosition: number | null;
  authorityScore: number;
  citedSource: string;
}

export interface MultiAgentPostResult {
  text: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  score: number;
  emotion: string;
  aspect: string;
  sarcasmDetected: boolean;
}

export interface MultiAgentRunResult {
  id: string;
  timestamp: string;
  brandName: string;
  industry: string;
  postCount: number;
  selectedAgents: AgentId[];
  sentimentAgent?: {
    overallNetSentiment: number;
    positivePct: number;
    neutralPct: number;
    negativePct: number;
    dominantEmotion: string;
    summary: string;
    posts: MultiAgentPostResult[];
  };
  trendAgent?: {
    emergingThemes: Array<{
      topic: string;
      stage: string;
      momentumScore: number;
      rationale: string;
    }>;
    narrativeShift: string;
  };
  crisisAgent?: {
    riskLevel: 'Low' | 'Moderate' | 'Elevated' | 'Critical';
    anomalyDetected: boolean;
    rootCause: string;
    immediateSteps: string[];
    draftHoldingStatement: string;
  };
  competitorAgent?: {
    positioningSummary: string;
    strengths: string[];
    whiteSpaceOpportunities: string[];
  };
  geoAgent?: {
    aiCitationReadiness: number;
    entityClarityNotes: string;
    recommendedQueries: string[];
    schemaRecommendations: string[];
  };
  strategyAgent?: {
    executiveSummary: string;
    prioritizedActions: Array<{
      priority: 'P1' | 'P2' | 'P3';
      owner: string;
      action: string;
      expectedImpact: string;
    }>;
  };
}
