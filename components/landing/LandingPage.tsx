'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import heroCommandImg from '@/src/assets/images/hero_command_editorial_1796939578670.jpg';
import agentOrchestrationImg from '@/src/assets/images/agent_orchestration_visual_1796939579762.jpg';
import trendSignalsImg from '@/src/assets/images/trend_signals_editorial_1796939580412.jpg';
import crisisRadarImg from '@/src/assets/images/crisis_radar_editorial_1796939579060.jpg';
import {
  AGENT_CATALOG,
  LANDING_FAQS,
  MARKET_COMPETITOR_MATRIX,
} from '@/lib/demo-data';
import { ThemeToggleButton } from '@/components/providers/ThemeProvider';
import { cn } from '@/lib/utils';

const AGENT_MECHANISM_DETAILS: Record<
  string,
  { goal: string; mechanism: string; outcome: string; sampleOutput: string }
> = {
  sentiment: {
    goal: 'Separate genuine product praise from sarcastic remarks and hidden billing friction.',
    mechanism:
      'Decomposes every post into aspect polarity (-100 to +100), 8 discrete emotions, and irony probability.',
    outcome: 'Eliminates 38% false-positive noise common in single-pass keyword listening.',
    sampleOutput: 'Aspect: API Rate Tiers · Score: -58 · Emotion: Frustration · Sarcasm: No',
  },
  trends: {
    goal: 'Identify emerging industry conversations before competitors saturate the narrative.',
    mechanism:
      'Clusters cross-platform posts across X, LinkedIn, Reddit, and News by 24h velocity acceleration.',
    outcome: 'Surfaces breakout themes 36–48 hours ahead of mainstream press cycles.',
    sampleOutput: '#AgenticListening · Stage: Emerging · Velocity: +312% · Peak: 21–28 days',
  },
  crisis: {
    goal: 'Contain regional outages and pricing rumors before sentiment drops compound.',
    mechanism:
      'Detects anomalous negative mention surges, extracts root cause, and drafts channel-ready responses.',
    outcome: 'Cuts first executive holding statement turnaround from 3 hours to under 12 minutes.',
    sampleOutput: 'Severity: Critical · Drop: -34 pts · Velocity: 4.8x · Holding draft ready',
  },
  competitor: {
    goal: 'Quantify brand strength versus category incumbents and uncover unserved demand.',
    mechanism:
      'Maps Share of Voice against Net Sentiment Score and isolates recurring rival vulnerabilities.',
    outcome: 'Gives product marketing exact message angles validated by competitor complaints.',
    sampleOutput: 'PulseTact +62 Net Sentiment vs. Category Avg +34 · Gap: Self-serve onboarding',
  },
  geo: {
    goal: 'Protect and grow brand authority inside AI-generated answers and search summaries.',
    mechanism:
      'Audits brand citation share across Gemini, ChatGPT, Perplexity, and AI Overviews with Schema tips.',
    outcome: 'Aligns public social proof with structured entity graphs that generative engines trust.',
    sampleOutput: 'Citation Readiness: 92/100 · Cited Domains: visiontact.com, saqibmasood.com',
  },
  strategy: {
    goal: 'Turn thousands of noisy social mentions into Monday-morning leadership decisions.',
    mechanism:
      'Synthesizes all five upstream agents into ranked P1–P3 actions assigned by department owner.',
    outcome: 'Replaces 14 hours of manual analyst slide decks with one auditable weekly brief.',
    sampleOutput: 'P1 (Engineering): Add 3x agency webhook burst queue · Expected: +18 sentiment lift',
  },
};

export default function LandingPage() {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('sentiment');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const activeAgent =
    AGENT_CATALOG.find((a) => a.id === selectedAgentId) ?? AGENT_CATALOG[0];
  const activeMechanism = AGENT_MECHANISM_DETAILS[activeAgent.id];

  function handleBriefingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setContactError('');

    const trimmedName = contactName.trim();
    const trimmedEmail = contactEmail.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (trimmedName.length < 2) {
      setContactError('Please enter your full name.');
      return;
    }
    if (!emailPattern.test(trimmedEmail)) {
      setContactError('Please enter a valid work email address.');
      return;
    }

    setContactSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#0B1220] dark:bg-[#090D16] dark:text-slate-100">
      {/* Top Bar Contract: Strict 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#FAFBFD]/95 backdrop-blur-sm dark:border-slate-800 dark:bg-[#090D16]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-8">
          <Link
            href="/"
            className="font-display text-xl font-bold tracking-tight text-[#0B1220] dark:text-white whitespace-nowrap shrink-0"
          >
            PulseTact
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex dark:text-slate-300"
          >
            <a
              href="#agents"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1220] hover:underline underline-offset-4 dark:hover:text-white"
            >
              Agents
            </a>
            <a
              href="#architecture"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1220] hover:underline underline-offset-4 dark:hover:text-white"
            >
              Architecture
            </a>
            <a
              href="#benchmarks"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1220] hover:underline underline-offset-4 dark:hover:text-white"
            >
              Benchmarks
            </a>
            <a
              href="#studio"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1220] hover:underline underline-offset-4 dark:hover:text-white"
            >
              Studio
            </a>
            <Link
              href="/signin"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1220] hover:underline underline-offset-4 dark:hover:text-white"
            >
              Sign In
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/signin"
              className="inline-flex rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0 sm:px-4 sm:text-sm"
            >
              Launch Demo
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden dark:border-slate-700 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-6 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-col gap-3 text-sm font-medium text-slate-700 dark:text-slate-200">
              <a href="#agents" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Agents
              </a>
              <a href="#architecture" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Architecture
              </a>
              <a href="#benchmarks" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Benchmarks
              </a>
              <a href="#studio" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Studio
              </a>
              <Link href="/signin" className="py-1 text-[#1D4ED8] dark:text-blue-400">
                Sign In / Launch Demo
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* SECTION 1: PROPOSITION — Editorial Hero */}
        <section className="mx-auto max-w-7xl px-6 pt-8 pb-12 lg:px-8 lg:pt-12 lg:pb-16">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
                    Multi-Agent Social Intelligence
                    <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                      ·
                    </span>
                    Built by VisionTact
                  </p>
                  <ThemeToggleButton />
                </div>

                <h1
                  className="mt-4 font-display font-bold tracking-tight text-[#0B1220] dark:text-white"
                  style={{
                    fontSize: 'clamp(2.15rem, 3.6vw, 3.3rem)',
                    lineHeight: 1.07,
                    textWrap: 'balance',
                  }}
                >
                  Six specialist AI agents that read market sentiment before narratives peak.
                </h1>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  PulseTact replaces static keyword dashboards with coordinated autonomous agents
                  for aspect-level emotion forensics, multimodal visual post analysis, multilingual
                  slang decoding, live crisis drafting, and generative search visibility across 13
                  executive modules.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-4 sm:gap-5">
                  <Link
                    href="/signin"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
                  >
                    Sign In &amp; Launch Demo
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <a
                    href="#agents"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1220] transition-colors hover:text-[#1D4ED8] dark:text-slate-200 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
                  >
                    Inspect the 6 Agents
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span>Concept by </span>
                <a
                  href="https://saqibmasood.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-[#1D4ED8] dark:text-slate-200 dark:decoration-slate-600 dark:hover:text-blue-400"
                >
                  Saqib Masood
                </a>
                <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                  ·
                </span>
                <span>Engineered under </span>
                <a
                  href="https://visiontact.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-[#1D4ED8] dark:text-slate-200 dark:decoration-slate-600 dark:hover:text-blue-400"
                >
                  VisionTact
                </a>
                <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                  ·
                </span>
                <Link
                  href="/signin"
                  className="font-medium text-[#1D4ED8] underline decoration-[#1D4ED8]/30 underline-offset-4 hover:text-[#1E40AF] dark:text-blue-400"
                >
                  Instant demo access ready
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 lg:col-span-6 dark:border-slate-800">
              <div className="relative aspect-[16/10] min-h-[260px] w-full lg:h-full lg:min-h-[430px] lg:aspect-auto">
                <Image
                  src={heroCommandImg}
                  alt="PulseTact executive briefing studio reviewing multi-agent social sentiment trends"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B1220]/85 via-[#0B1220]/35 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white">
                  <div>
                    <p className="font-display text-sm font-semibold tracking-tight text-white">
                      Executive Intelligence Briefing Room
                    </p>
                    <p className="mt-0.5 text-xs text-slate-200">
                      Sentiment forensics · Trend velocity · Crisis triage · GEO authority
                    </p>
                  </div>
                  <Link
                    href="/signin"
                    className="hidden rounded-md bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/25 sm:inline-flex whitespace-nowrap shrink-0"
                  >
                    Open Workspace
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Quantified Capability Strip */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-y border-slate-200 py-6 lg:grid-cols-4 lg:gap-8 dark:border-slate-800">
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0B1220] tabular-nums lg:text-3xl dark:text-white">
                13 Modules
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Core intelligence, multimodal vision, multilingual slang, and RBAC
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0B1220] tabular-nums lg:text-3xl dark:text-white">
                8 Emotions
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Aspect-level polarity paired with sarcasm and irony disambiguation
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0B1220] tabular-nums lg:text-3xl dark:text-white">
                36–48 hrs
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Earlier breakout detection before narratives reach mainstream press
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-[#0B1220] tabular-nums lg:text-3xl dark:text-white">
                4 AI Engines
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Native GEO visibility tracking across Gemini, ChatGPT, and Perplexity
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: MECHANISM — Multi-Agent System & Interactive Inspector */}
        <section
          id="agents"
          className="border-t border-slate-200 bg-white py-20 lg:py-24 dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-blue-400">
                Multi-Agent Architecture
              </p>
              <h2
                className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1220] lg:text-4xl dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                One prompt cannot replace an intelligence team. Six coordinated agents can.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Grounded in enterprise research across Brandwatch, Talkwalker, Sprout Social,
                Sprinklr, and Meltwater, PulseTact separates listening into dedicated cognitive
                agents—plus dedicated Multimodal Vision and Multilingual Cultural NLP labs.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="relative aspect-[16/9] w-full lg:h-full lg:aspect-auto">
                  <Image
                    src={agentOrchestrationImg}
                    alt="Architectural interlocking aluminum and cobalt glass modules representing multi-agent orchestration"
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#FAFBFD] p-6 lg:col-span-7 lg:p-8 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-4 dark:border-slate-800">
                    {AGENT_CATALOG.map((agent) => (
                      <button
                        key={agent.id}
                        type="button"
                        onClick={() => setSelectedAgentId(agent.id)}
                        className={cn(
                          'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                          selectedAgentId === agent.id
                            ? 'bg-[#0B1220] text-white dark:bg-blue-600'
                            : 'bg-white text-slate-600 border border-slate-200 hover:text-[#0B1220] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:text-white'
                        )}
                      >
                        {agent.index}. {agent.shortName}
                      </button>
                    ))}
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeAgent.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="mt-6">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Specialist Agent {activeAgent.index}
                          <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                            ·
                          </span>
                          {activeAgent.metric}
                        </p>
                        <h3 className="mt-2 font-display text-2xl font-semibold text-[#0B1220] dark:text-white">
                          {activeAgent.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {activeAgent.description}
                        </p>
                      </div>

                      <dl className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 sm:grid-cols-3 dark:border-slate-800">
                        <div>
                          <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            User Goal
                          </dt>
                          <dd className="mt-1.5 text-sm leading-snug text-slate-800 dark:text-slate-200">
                            {activeMechanism.goal}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            Agent Mechanism
                          </dt>
                          <dd className="mt-1.5 text-sm leading-snug text-slate-800 dark:text-slate-200">
                            {activeMechanism.mechanism}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            Measurable Outcome
                          </dt>
                          <dd className="mt-1.5 text-sm leading-snug text-slate-800 dark:text-slate-200">
                            {activeMechanism.outcome}
                          </dd>
                        </div>
                      </dl>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                    Sample Signal: {activeMechanism.sampleOutput}
                  </span>
                  <Link
                    href="/signin"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] dark:text-blue-400 whitespace-nowrap shrink-0"
                  >
                    Run live in workspace
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Numbered Editorial Directory of All 6 Agents */}
            <div className="mt-12 grid grid-cols-1 divide-y divide-slate-200 border-t border-b border-slate-200 md:grid-cols-2 md:divide-y-0 dark:divide-slate-800 dark:border-slate-800">
              {AGENT_CATALOG.map((agent, idx) => (
                <div
                  key={agent.id}
                  className={cn(
                    'py-7',
                    idx % 2 === 0
                      ? 'md:pr-10 md:border-r md:border-slate-200 dark:md:border-slate-800'
                      : 'md:pl-10',
                    idx >= 2 && 'md:border-t md:border-slate-200 dark:md:border-slate-800'
                  )}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                      {agent.index}. {agent.name}
                    </h3>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                      {agent.metric}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {agent.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: ARCHITECTURE & PROOF */}
        <section id="architecture" className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <article className="flex flex-col">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                <Image
                  src={trendSignalsImg}
                  alt="Refracted optical cobalt glass prism representing social signal separation and trend velocity forecasting"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
              <div className="mt-6">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Trend Velocity, Visual Forensics &amp; GEO Convergence
                  <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                    ·
                  </span>
                  48-Hour Early Signal Window
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1220] dark:text-white">
                  From fragmented social chatter to AI search citation authority.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Social conversations no longer stay confined to timelines—they directly feed how
                  Gemini, ChatGPT, and Perplexity answer buyer questions. PulseTact connects live
                  topic acceleration, multimodal image forensics, and multilingual slang decoding
                  with Generative Engine Optimization.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-6 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div>
                    <p className="font-mono text-xl font-semibold text-[#0B1220] tabular-nums dark:text-white">
                      +248%
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Average velocity caught at Emerging stage before peak
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-semibold text-[#0B1220] tabular-nums dark:text-white">
                      92 / 100
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Target entity clarity benchmark across 4 AI answer engines
                    </p>
                  </div>
                </div>
              </div>
            </article>

            <article className="flex flex-col">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                <Image
                  src={crisisRadarImg}
                  alt="Calm executive communications studio at twilight representing real-time crisis mitigation"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
              <div className="mt-6">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Live Alert Rules, Crisis Radar &amp; Board Publishing
                  <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                    ·
                  </span>
                  Root-Cause Triage in Minutes
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1220] dark:text-white">
                  Detect anomalies early and respond with grounded precision.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Define custom threshold rules over real-time mention feeds, separate authentic
                  category voices from coordinated bot networks, draft executive holding statements
                  in seconds, and export board-ready PDF intelligence reports.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-6 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div>
                    <p className="font-mono text-xl font-semibold text-[#0B1220] tabular-nums dark:text-white">
                      11 min
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Median draft-to-approval response time during simulated spikes
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-semibold text-[#0B1220] tabular-nums dark:text-white">
                      -70%
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Reduction in weekly manual executive briefing preparation
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* SECTION 4: BENCHMARKS */}
        <section
          id="benchmarks"
          className="border-t border-slate-200 bg-white py-20 lg:py-24 dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#1D4ED8] dark:text-blue-400">
                  Market Research Benchmark
                </p>
                <h2
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1220] lg:text-4xl dark:text-white"
                  style={{ textWrap: 'balance' }}
                >
                  How multi-agent orchestration compares to legacy enterprise suites.
                </h2>
              </div>
              <Link
                href="/signin"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] dark:text-blue-400 whitespace-nowrap shrink-0"
              >
                Open Live Competitor Module
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F3F5F9] text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                    <th className="px-5 py-3.5">Platform</th>
                    <th className="px-5 py-3.5">AI Architecture</th>
                    <th className="px-5 py-3.5">Sentiment Granularity</th>
                    <th className="px-5 py-3.5">Trend Forecasting</th>
                    <th className="px-5 py-3.5">Crisis Playbooks</th>
                    <th className="px-5 py-3.5">GEO / AI Search</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950">
                  {MARKET_COMPETITOR_MATRIX.map((row) => (
                    <tr
                      key={row.platform}
                      className={cn(
                        'transition-colors',
                        row.highlight
                          ? 'bg-[#1D4ED8]/[0.05] dark:bg-blue-500/10'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-900/60'
                      )}
                    >
                      <td className="px-5 py-4 font-semibold text-[#0B1220] dark:text-white whitespace-nowrap">
                        {row.platform}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {row.architecture}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {row.sentimentDepth}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {row.trendForecasting}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {row.crisisPlaybooks}
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-800 dark:text-slate-200">
                        {row.geoAnswerTracking}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SECTION 5: PROVENANCE, SEO/GEO ENTITY AUTHORITY & FAQ */}
        <section id="studio" className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-blue-400">
                Product Provenance &amp; Studio
              </p>
              <h2
                className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1220] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Designed to cross the gap from AI demo to enterprise system.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                PulseTact is a flagship operational intelligence concept owned by{' '}
                <a
                  href="https://saqibmasood.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0B1220] underline decoration-slate-300 underline-offset-4 hover:text-[#1D4ED8] dark:text-white dark:decoration-slate-600 dark:hover:text-blue-400"
                >
                  Saqib Masood
                </a>
                —founder, writer, and AI product builder focused on production enterprise AI
                systems, voice agents, and operational intelligence.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                All platform engineering, model laboratory standards, and intellectual property are
                stewarded under{' '}
                <a
                  href="https://visiontact.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0B1220] underline decoration-slate-300 underline-offset-4 hover:text-[#1D4ED8] dark:text-white dark:decoration-slate-600 dark:hover:text-blue-400"
                >
                  VisionTact
                </a>
                , an AI product studio, model lab, and enterprise AI training practice building
                connected systems alongside studio products such as VoiceTact and OpsStak.
              </p>

              <div className="mt-7 flex flex-wrap gap-6 border-t border-slate-200 pt-5 text-sm font-medium dark:border-slate-800">
                <a
                  href="https://saqibmasood.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0B1220] hover:text-[#1D4ED8] dark:text-slate-200 dark:hover:text-blue-400"
                >
                  saqibmasood.com
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="https://visiontact.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0B1220] hover:text-[#1D4ED8] dark:text-slate-200 dark:hover:text-blue-400"
                >
                  visiontact.com
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <h3 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white">
                Frequently Asked Questions
              </h3>
              <div className="mt-4 divide-y divide-slate-200 border-t border-b border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {LANDING_FAQS.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div key={faq.question} className="py-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                        className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#0B1220] transition-colors hover:text-[#1D4ED8] dark:text-slate-100 dark:hover:text-blue-400"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={cn(
                            'h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200',
                            isOpen && 'rotate-180 text-[#1D4ED8] dark:text-blue-400'
                          )}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-3 pr-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: CONVERSION */}
        <section className="border-t border-slate-200 bg-[#F3F5F9] py-20 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <h2
                  className="font-display text-3xl font-bold tracking-tight text-[#0B1220] lg:text-4xl dark:text-white"
                  style={{ textWrap: 'balance' }}
                >
                  Run all six agents live or schedule an enterprise briefing.
                </h2>
                <p className="mt-4 max-w-lg text-base text-slate-600 dark:text-slate-300">
                  Explore all 13 PulseTact modules immediately with pre-configured demo
                  credentials, or request a custom multi-agent deployment blueprint from the
                  VisionTact studio team.
                </p>
                <div className="mt-7">
                  <Link
                    href="/signin"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0B1220] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
                  >
                    Open Interactive Demo
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 lg:p-8 dark:border-slate-800 dark:bg-slate-950">
                <h3 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                  Request Custom Enterprise Deployment
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Tailored multi-agent listening, private model tuning, and GEO pipelines.
                </p>

                {contactSubmitted ? (
                  <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                    <div className="flex items-center gap-2 font-semibold">
                      <Check className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                      Briefing request logged for {contactName}
                    </div>
                    <p className="mt-1 text-emerald-800 dark:text-emerald-300">
                      Our team at VisionTact will follow up at{' '}
                      <span className="font-mono">{contactEmail}</span>.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setContactSubmitted(false);
                        setContactName('');
                        setContactEmail('');
                        setContactOrg('');
                      }}
                      className="mt-3 text-xs font-semibold underline underline-offset-4"
                    >
                      Submit another inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleBriefingSubmit} noValidate className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="briefing-name"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          Full Name
                        </label>
                        <input
                          id="briefing-name"
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Alex Morgan"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220] outline-none transition-colors focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="briefing-email"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          Work Email
                        </label>
                        <input
                          id="briefing-email"
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="alex@company.com"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220] outline-none transition-colors focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="briefing-org"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Organization &amp; Primary Channels
                      </label>
                      <input
                        id="briefing-org"
                        type="text"
                        value={contactOrg}
                        onChange={(e) => setContactOrg(e.target.value)}
                        placeholder="Acme Corp — X, LinkedIn, Reddit, AI Search"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220] outline-none transition-colors focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    {contactError && (
                      <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
                        {contactError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
                    >
                      Schedule Architecture Briefing
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-[#0B1220] dark:text-white">
              PulseTact
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              © 2026{' '}
              <a
                href="https://visiontact.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-slate-700 hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:text-blue-400"
              >
                VisionTact
              </a>
              . All rights reserved. Concept owned by{' '}
              <a
                href="https://saqibmasood.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-slate-700 hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:text-blue-400"
              >
                Saqib Masood
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <a href="#agents" className="hover:text-[#0B1220] dark:hover:text-white">
              Agents
            </a>
            <a href="#benchmarks" className="hover:text-[#0B1220] dark:hover:text-white">
              Benchmarks
            </a>
            <Link href="/signin" className="hover:text-[#0B1220] dark:hover:text-white">
              Demo Sign In
            </Link>
            <a
              href="https://saqibmasood.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1D4ED8] dark:hover:text-blue-400"
            >
              saqibmasood.com
            </a>
            <a
              href="https://visiontact.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1D4ED8] dark:hover:text-blue-400"
            >
              visiontact.com
            </a>
            <ThemeToggleButton />
          </div>
        </div>
      </footer>
    </div>
  );
}
