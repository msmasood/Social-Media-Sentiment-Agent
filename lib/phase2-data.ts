import type { CrisisSeverity, EmotionLabel, SocialChannel } from './types';

export interface AlertRule {
  id: string;
  name: string;
  channel: 'All' | SocialChannel;
  metric: 'sentiment_below' | 'keyword_match' | 'velocity_spike';
  thresholdValue: string;
  severity: CrisisSeverity;
  enabled: boolean;
  triggerCount: number;
}

export interface LiveStreamItem {
  id: string;
  receivedAt: string;
  author: string;
  handle: string;
  channel: SocialChannel;
  text: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  score: number;
  emotion: EmotionLabel;
  matchedRules: string[];
}

export interface MultilingualPreset {
  id: string;
  label: string;
  languageHint: string;
  brand: string;
  text: string;
}

export interface InfluencerProfile {
  id: string;
  name: string;
  handle: string;
  channel: SocialChannel;
  category: string;
  followers: number;
  engagementRate: number;
  netSentimentImpact: number; // -100 to +100
  authenticityScore: number; // 0 to 100
  botRisk: 'Low' | 'Moderate' | 'High';
  outreachStatus: 'Monitor' | 'Engage' | 'Priority Partner' | 'Flagged';
  recentNarrative: string;
}

export interface WorkspaceProfile {
  id: string;
  name: string;
  domain: string;
  plan: string;
  activeChannels: number;
  monitoredLanguages: number;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Executive Director' | 'Lead Intelligence Analyst' | 'Head of Brand Communications' | 'Client Stakeholder';
  workspace: string;
  lastActive: string;
}

export const INITIAL_ALERT_RULES: AlertRule[] = [
  {
    id: 'rule-1',
    name: 'Critical Negative Sentiment Drop',
    channel: 'All',
    metric: 'sentiment_below',
    thresholdValue: '-45',
    severity: 'Critical',
    enabled: true,
    triggerCount: 2,
  },
  {
    id: 'rule-2',
    name: 'API Outage / Throttling Keyword Radar',
    channel: 'X',
    metric: 'keyword_match',
    thresholdValue: 'throttling, outage, down, timeout',
    severity: 'Critical',
    enabled: true,
    triggerCount: 1,
  },
  {
    id: 'rule-3',
    name: 'Reddit Pricing or Billing Friction',
    channel: 'Reddit',
    metric: 'keyword_match',
    thresholdValue: 'pricing, billing, refund, expensive',
    severity: 'Elevated',
    enabled: true,
    triggerCount: 1,
  },
  {
    id: 'rule-4',
    name: 'LinkedIn Executive Mention Watch',
    channel: 'LinkedIn',
    metric: 'keyword_match',
    thresholdValue: 'VisionTact, Saqib, PulseTact, GEO',
    severity: 'Watch',
    enabled: true,
    triggerCount: 3,
  },
];

export const LIVE_STREAM_POOL: Array<Omit<LiveStreamItem, 'id' | 'receivedAt' | 'matchedRules'>> = [
  {
    author: 'Nadia Al-Mansoor',
    handle: '@nadia_aistrat',
    channel: 'LinkedIn',
    text: 'Tested PulseTact GEO visibility module for our MENA expansion—spotted two missing Schema links immediately.',
    sentiment: 'Positive',
    score: 84,
    emotion: 'Trust',
  },
  {
    author: 'DevOps Weekly',
    handle: '@devopswkly',
    channel: 'X',
    text: 'Heads up: seeing brief webhook throttling timeouts on EU ingestion queues during peak lunch traffic.',
    sentiment: 'Negative',
    score: -62,
    emotion: 'Frustration',
  },
  {
    author: 'r/SaaSAnalytics',
    handle: 'u/revops_lead',
    channel: 'Reddit',
    text: 'Comparing annual pricing against Brandwatch—VisionTact’s multi-agent studio approach is refreshingly transparent.',
    sentiment: 'Positive',
    score: 76,
    emotion: 'Anticipation',
  },
  {
    author: 'Liam O’Connor',
    handle: '@liam_prdesk',
    channel: 'X',
    text: 'Our client’s checkout outage started trending on X 18 minutes before engineering paged on-call. Anomaly agents caught it first.',
    sentiment: 'Positive',
    score: 71,
    emotion: 'Trust',
  },
  {
    author: 'r/ProductManagement',
    handle: 'u/pm_berlin',
    channel: 'Reddit',
    text: 'Anyone else frustrated by billing seats on legacy listening platforms? Paying $40k/yr for basic keyword exports is wild.',
    sentiment: 'Negative',
    score: -54,
    emotion: 'Anger',
  },
  {
    author: 'Clara Mendoza',
    handle: '@claram_growth',
    channel: 'YouTube',
    text: 'New breakdown live: how Saqib Masood and VisionTact structure multi-agent workflows for production reliability.',
    sentiment: 'Positive',
    score: 89,
    emotion: 'Joy',
  },
  {
    author: 'Fintech Watch',
    handle: 'fintechwatch.io',
    channel: 'News',
    text: 'Enterprise comms teams now treat generative AI answer accuracy as a Tier-1 brand reputation KPI alongside social sentiment.',
    sentiment: 'Neutral',
    score: 22,
    emotion: 'Curiosity',
  },
  {
    author: 'Omar Farooq',
    handle: '@omar_builds',
    channel: 'X',
    text: 'API gateway looks totally down on US-East burst import right now—getting 429 timeout errors across three client workspaces!',
    sentiment: 'Negative',
    score: -78,
    emotion: 'Anger',
  },
];

export const MULTILINGUAL_PRESETS: MultilingualPreset[] = [
  {
    id: 'ur-roman',
    label: 'Roman Urdu (Pakistani Tech Slang)',
    languageHint: 'Roman Urdu / Urdu-English code-switching',
    brand: 'PulseTact by VisionTact',
    text: 'Yaar VisionTact ka naya multi-agent system waqai aag laga raha hai! Pehle walay tools sirf scene on dikhate thay, par yeh asli root cause pakar leta hai—bas pricing thori tight hai startups ke liye.',
  },
  {
    id: 'ar-gulf',
    label: 'Arabic (MENA Enterprise Chatter)',
    languageHint: 'Modern Standard & Gulf Arabic',
    brand: 'PulseTact by VisionTact',
    text: 'بصراحة تجربة منصة تحليل المشاعر متعددة الوكلاء ممتازة جداً في رصد الأزمات مبكراً، لكن نحتاج دعم أسرع للربط مع أنظمة خدمة العملاء باللهجات المحلية.',
  },
  {
    id: 'en-sarcasm',
    label: 'English (Gen-Z Irony & Slang)',
    languageHint: 'English Internet Slang / Sarcasm',
    brand: 'AeroRing Pro',
    text: 'Not them charging $10/month just to tell me I slept 4 hours 💀 hardware ate and left no crumbs tho, battery life is actually insane.',
  },
  {
    id: 'es-latam',
    label: 'Spanish (LatAm Consumer Reaction)',
    languageHint: 'Latin American Spanish',
    brand: 'NovaPay Global',
    text: 'Me encanta la tarjeta virtual de NovaPay para viajar, pero hoy la app se cayó justo al pagar el hotel. Qué coraje que soporte tarde tanto en responder.',
  },
  {
    id: 'fr-tech',
    label: 'French (European SaaS Review)',
    languageHint: 'French',
    brand: 'PulseTact by VisionTact',
    text: 'Enfin une plateforme d’écoute sociale qui ne se contente pas de nuages de mots. Le suivi GEO sur Gemini et Perplexity change complètement nos rapports COMEX.',
  },
  {
    id: 'de-enterprise',
    label: 'German (DACH Security & Ops)',
    languageHint: 'German',
    brand: 'PulseTact by VisionTact',
    text: 'Die Multi-Agenten-Architektur liefert erstaunlich präzise Krisenanalysen, allerdings wünschen wir uns für deutsche Konzerne eine einfachere SAML-SSO-Selbstkonfiguration.',
  },
];

export const INITIAL_INFLUENCERS: InfluencerProfile[] = [
  {
    id: 'inf-1',
    name: 'Elena Vance',
    handle: '@elenavance_cx',
    channel: 'LinkedIn',
    category: 'Enterprise CX & Analytics',
    followers: 48200,
    engagementRate: 6.4,
    netSentimentImpact: 86,
    authenticityScore: 97,
    botRisk: 'Low',
    outreachStatus: 'Priority Partner',
    recentNarrative: 'Advocating multi-agent aspect forensics over static Boolean listening',
  },
  {
    id: 'inf-2',
    name: 'Sana Tariq',
    handle: '@sanatariq_data',
    channel: 'YouTube',
    category: 'Applied AI Engineering',
    followers: 94500,
    engagementRate: 7.8,
    netSentimentImpact: 88,
    authenticityScore: 95,
    botRisk: 'Low',
    outreachStatus: 'Priority Partner',
    recentNarrative: 'Published deep-dive benchmark on multilingual NLP agent pipelines',
  },
  {
    id: 'inf-3',
    name: 'Marcus Chen',
    handle: '@mchen_builds',
    channel: 'X',
    category: 'AI Founders & Product',
    followers: 29400,
    engagementRate: 5.9,
    netSentimentImpact: 62,
    authenticityScore: 93,
    botRisk: 'Low',
    outreachStatus: 'Engage',
    recentNarrative: 'Highlighting sarcasm detection failures in legacy social monitoring tools',
  },
  {
    id: 'inf-4',
    name: 'David K. Sterling',
    handle: '@dksterling_vp',
    channel: 'LinkedIn',
    category: 'CMO & Brand Strategy',
    followers: 62100,
    engagementRate: 4.5,
    netSentimentImpact: 79,
    authenticityScore: 96,
    botRisk: 'Low',
    outreachStatus: 'Engage',
    recentNarrative: 'Comparing PulseTact against Brandwatch and Meltwater for Q1 consolidation',
  },
  {
    id: 'inf-5',
    name: 'Priya Nair',
    handle: '@priyanair_pr',
    channel: 'X',
    category: 'Crisis Communications',
    followers: 18700,
    engagementRate: 4.2,
    netSentimentImpact: -58,
    authenticityScore: 92,
    botRisk: 'Low',
    outreachStatus: 'Monitor',
    recentNarrative: 'Flagged agency burst ingestion rate throttling during Reddit pricing spike',
  },
  {
    id: 'inf-6',
    name: 'PromoBoost Network',
    handle: '@viral_trend_hub99',
    channel: 'X',
    category: 'Coordinated Repost Cluster',
    followers: 142000,
    engagementRate: 0.4,
    netSentimentImpact: -31,
    authenticityScore: 28,
    botRisk: 'High',
    outreachStatus: 'Flagged',
    recentNarrative: 'Automated repetitive negative quote-tweets detected across 14 linked handles',
  },
];

export const WORKSPACES: WorkspaceProfile[] = [
  {
    id: 'ws-visiontact',
    name: 'VisionTact Global Studio',
    domain: 'visiontact.com',
    plan: 'Enterprise Multi-Agent',
    activeChannels: 5,
    monitoredLanguages: 42,
  },
  {
    id: 'ws-fintech',
    name: 'NovaPay Consumer Fintech',
    domain: 'novapay.example',
    plan: 'Crisis & Comms Suite',
    activeChannels: 5,
    monitoredLanguages: 18,
  },
  {
    id: 'ws-hardware',
    name: 'AeroRing Product Launch',
    domain: 'aeroring.example',
    plan: 'Brand & Visual Intelligence',
    activeChannels: 4,
    monitoredLanguages: 12,
  },
];

export const INITIAL_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Saqib Masood',
    email: 'saqib@visiontact.com',
    role: 'Executive Director',
    workspace: 'VisionTact Global Studio',
    lastActive: 'Active now',
  },
  {
    id: 'tm-2',
    name: 'Amna Khan',
    email: 'analyst@visiontact.com',
    role: 'Lead Intelligence Analyst',
    workspace: 'VisionTact Global Studio',
    lastActive: '8m ago',
  },
  {
    id: 'tm-3',
    name: 'Adnan Ahmed',
    email: 'comms@visiontact.com',
    role: 'Head of Brand Communications',
    workspace: 'VisionTact Global Studio',
    lastActive: '24m ago',
  },
  {
    id: 'tm-4',
    name: 'Shah Fahad',
    email: 'fahad@visiontact.com',
    role: 'Lead Intelligence Analyst',
    workspace: 'NovaPay Consumer Fintech',
    lastActive: '1h ago',
  },
  {
    id: 'tm-5',
    name: 'Elena Vance',
    email: 'elena@enterprise-client.io',
    role: 'Client Stakeholder',
    workspace: 'AeroRing Product Launch',
    lastActive: '3h ago',
  },
];

export const RBAC_MATRIX = [
  {
    capability: 'Dispatch Live 6-Agent & Vision Pipelines',
    exec: 'Full Control',
    analyst: 'Run & Save',
    comms: 'Run & Save',
    client: 'Read Only',
  },
  {
    capability: 'Configure Crisis Alert Rules & Thresholds',
    exec: 'Full Control',
    analyst: 'Edit Rules',
    comms: 'Full Control',
    client: 'View Only',
  },
  {
    capability: 'Publish & Approve PR Holding Playbooks',
    exec: 'Approve & Publish',
    analyst: 'Draft Only',
    comms: 'Approve & Publish',
    client: 'View Only',
  },
  {
    capability: 'GEO Entity Authority & Schema Audits',
    exec: 'Full Control',
    analyst: 'Run & Export',
    comms: 'View & Export',
    client: 'View Only',
  },
  {
    capability: 'Executive Board Reports & PDF Export',
    exec: 'Full Control',
    analyst: 'Generate & Export',
    comms: 'Generate & Export',
    client: 'Download PDF',
  },
  {
    capability: 'Workspace Governance & Role Administration',
    exec: 'Full Control',
    analyst: 'No Access',
    comms: 'No Access',
    client: 'No Access',
  },
];
