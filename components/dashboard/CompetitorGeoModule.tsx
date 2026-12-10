'use client';

import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, Loader2, Plus, Sparkles } from 'lucide-react';
import { COMPETITOR_BENCHMARKS, GEO_VISIBILITY_METRICS } from '@/lib/demo-data';
import { useTheme } from '@/components/providers/ThemeProvider';
import type { CompetitorBenchmark, GeoVisibilityMetric } from '@/lib/types';
import { cn, formatSignedScore } from '@/lib/utils';

export function CompetitorBenchmarksView() {
  const { theme } = useTheme();
  const [competitors, setCompetitors] = useState<CompetitorBenchmark[]>(COMPETITOR_BENCHMARKS);
  const [newName, setNewName] = useState('');
  const [newTheme, setNewTheme] = useState('');

  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  function handleAddCompetitor(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const entry: CompetitorBenchmark = {
      id: `comp-${Date.now()}`,
      name: trimmed,
      shareOfVoice: 7.4,
      netSentiment: 33,
      mentions30d: 12400,
      positivePct: 51,
      engagementRate: 2.5,
      topTheme: newTheme.trim() || 'Category Monitoring & Analytics',
      vulnerability: 'Pending multi-agent deep crawl',
    };
    setCompetitors((prev) => [...prev, entry]);
    setNewName('');
    setNewTheme('');
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Share of Voice (%) vs. Net Sentiment Score
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              30-day rolling competitive benchmark across public social and earned news streams
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {competitors.length} tracked brands
          </span>
        </div>

        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={competitors} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} />
              <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  border: `1px solid ${gridColor}`,
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: isDark ? '#F8FAFC' : '#0B1220',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="shareOfVoice"
                name="Share of Voice %"
                fill={isDark ? '#64748B' : '#0B1220'}
                radius={[4, 4, 0, 0]}
                animationDuration={220}
              />
              <Bar
                dataKey="netSentiment"
                name="Net Sentiment"
                fill="#2563EB"
                radius={[4, 4, 0, 0]}
                animationDuration={220}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#FAFBFD] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <th className="px-5 py-3.5">Brand</th>
                <th className="px-4 py-3.5 text-right">SOV %</th>
                <th className="px-4 py-3.5 text-right">Net Sentiment</th>
                <th className="px-4 py-3.5 text-right">30d Mentions</th>
                <th className="px-4 py-3.5">Top Winning Theme</th>
                <th className="px-5 py-3.5">Identified Vulnerability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {competitors.map((comp) => (
                <tr
                  key={comp.id}
                  className={cn(
                    comp.isPrimary
                      ? 'bg-[#1D4ED8]/[0.05] dark:bg-blue-500/10'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  )}
                >
                  <td className="px-5 py-3.5 font-semibold text-[#0B1220] dark:text-white whitespace-nowrap">
                    {comp.name}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#0B1220] tabular-nums dark:text-slate-100">
                    {comp.shareOfVoice.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                    {formatSignedScore(comp.netSentiment)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-slate-600 tabular-nums dark:text-slate-400">
                    {comp.mentions30d.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                    {comp.topTheme}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">
                    {comp.vulnerability}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleAddCompetitor}
          className="flex flex-wrap items-end gap-3 border-t border-slate-200 bg-[#FAFBFD] p-4 dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="min-w-[200px] flex-1">
            <label
              htmlFor="comp-name"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
            >
              Add Competitor to Watchlist
            </label>
            <input
              id="comp-name"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Hootsuite Insights"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div className="min-w-[220px] flex-1">
            <label
              htmlFor="comp-theme"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
            >
              Primary Positioning Theme
            </label>
            <input
              id="comp-theme"
              type="text"
              value={newTheme}
              onChange={(e) => setNewTheme(e.target.value)}
              placeholder="e.g., Mid-market social publishing"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1220] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Brand
          </button>
        </form>
      </div>
    </div>
  );
}

interface GeoAuditResult {
  authorityScore: number;
  diagnosis: string;
  geoActions: Array<{ title: string; impact: string; detail: string }>;
  schemaGraphTips: string[];
  targetPrompts: string[];
}

export function GeoVisibilityView() {
  const [engineFilter, setEngineFilter] = useState<'All' | GeoVisibilityMetric['engine']>('All');
  const [brandEntity, setBrandEntity] = useState('VisionTact & PulseTact');
  const [domain, setDomain] = useState('visiontact.com');
  const [focusTopic, setFocusTopic] = useState(
    'Multi-agent social media sentiment analysis and enterprise AI studios'
  );
  const [auditing, setAuditing] = useState(false);
  const [auditError, setAuditError] = useState('');
  const [auditResult, setAuditResult] = useState<GeoAuditResult | null>(null);

  const filteredQueries =
    engineFilter === 'All'
      ? GEO_VISIBILITY_METRICS
      : GEO_VISIBILITY_METRICS.filter((q) => q.engine === engineFilter);

  const citedCount = GEO_VISIBILITY_METRICS.filter((q) => q.cited).length;
  const avgAuthority = Math.round(
    GEO_VISIBILITY_METRICS.reduce((sum, q) => sum + q.authorityScore, 0) /
      GEO_VISIBILITY_METRICS.length
  );

  async function runLiveGeoAudit(e: React.FormEvent) {
    e.preventDefault();
    setAuditing(true);
    setAuditError('');
    try {
      const res = await fetch('/api/agents/geo-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandEntity, domain, focusTopic }),
      });
      const data = await res.json();
      if (!res.ok || data.status === 'error') {
        throw new Error(data.error || 'Failed to complete GEO audit.');
      }
      setAuditResult(data.audit as GeoAuditResult);
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : 'Unable to run GEO audit.');
    } finally {
      setAuditing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            AI Answer Citation Rate
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold text-[#1D4ED8] tabular-nums dark:text-blue-400">
            {citedCount}/{GEO_VISIBILITY_METRICS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            83.3% tracked prompts cite VisionTact / Saqib Masood entities
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Average Entity Authority
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold text-[#0B1220] tabular-nums dark:text-white">
            {avgAuthority}/100
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across Gemini, ChatGPT, Perplexity, and AI Overviews
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Anchored Entity Domains
          </p>
          <div className="mt-2 flex flex-col gap-1 text-xs font-semibold text-[#0B1220] dark:text-slate-100">
            <a
              href="https://visiontact.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#1D4ED8] dark:hover:text-blue-400"
            >
              visiontact.com (Publisher &amp; Studio)
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://saqibmasood.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#1D4ED8] dark:hover:text-blue-400"
            >
              saqibmasood.com (Concept Owner &amp; Founder)
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Generative Answer Engine Citation Monitor
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tracks how leading LLMs summarize brand reputation and which domains they attribute
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F3F5F9] p-1 dark:bg-slate-800">
            {(['All', 'Gemini', 'ChatGPT', 'Perplexity', 'AI Overviews'] as const).map((eng) => (
              <button
                key={eng}
                type="button"
                onClick={() => setEngineFilter(eng)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                  engineFilter === eng
                    ? 'bg-white text-[#0B1220] shadow-xs dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 hover:text-[#0B1220] dark:text-slate-300 dark:hover:text-white'
                )}
              >
                {eng}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#FAFBFD] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <th className="px-6 py-3">Buyer AI Search Prompt</th>
                <th className="px-4 py-3">Engine</th>
                <th className="px-4 py-3">Citation Status</th>
                <th className="px-4 py-3 text-right">Authority</th>
                <th className="px-6 py-3">Cited Source / Opportunity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredQueries.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-6 py-3.5 font-medium text-[#0B1220] dark:text-slate-100">
                    {row.query}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {row.engine}
                  </td>
                  <td
                    className={cn(
                      'px-4 py-3.5 font-semibold whitespace-nowrap',
                      row.cited
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    )}
                  >
                    {row.cited ? `Cited (#${row.rankPosition})` : 'Not Yet Cited'}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#0B1220] tabular-nums dark:text-white">
                    {row.authorityScore}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-slate-600 dark:text-slate-400">
                    {row.citedSource}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Live GEO &amp; Entity Authority Audit Agent
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Run a live Gemini-powered GEO audit on visiontact.com, saqibmasood.com, or any custom
              brand domain
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setBrandEntity('VisionTact & PulseTact');
                setDomain('visiontact.com');
                setFocusTopic(
                  'Enterprise AI product studio, model lab, and multi-agent social sentiment intelligence'
                );
              }}
              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#1D4ED8] dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-500"
            >
              Preset: visiontact.com
            </button>
            <button
              type="button"
              onClick={() => {
                setBrandEntity('Saqib Masood');
                setDomain('saqibmasood.com');
                setFocusTopic(
                  'Enterprise AI product builder, multi-agent operational intelligence, and voice agents'
                );
              }}
              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#1D4ED8] dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-500"
            >
              Preset: saqibmasood.com
            </button>
          </div>
        </div>

        <form onSubmit={runLiveGeoAudit} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-3">
            <label
              htmlFor="geo-entity"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Brand / Entity
            </label>
            <input
              id="geo-entity"
              type="text"
              value={brandEntity}
              onChange={(e) => setBrandEntity(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div className="md:col-span-3">
            <label
              htmlFor="geo-domain"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Primary Domain
            </label>
            <input
              id="geo-domain"
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div className="md:col-span-4">
            <label
              htmlFor="geo-topic"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Target Topic / Category
            </label>
            <input
              id="geo-topic"
              type="text"
              value={focusTopic}
              onChange={(e) => setFocusTopic(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              disabled={auditing}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 whitespace-nowrap"
            >
              {auditing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Auditing...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Run GEO Audit
                </>
              )}
            </button>
          </div>
        </form>

        {auditError && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            {auditError}
          </p>
        )}

        {auditResult && (
          <div className="mt-6 space-y-5 border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-baseline gap-4">
              <p className="font-mono text-2xl font-semibold text-[#1D4ED8] tabular-nums dark:text-blue-400">
                {auditResult.authorityScore}/100
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{auditResult.diagnosis}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {auditResult.geoActions.map((act, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-[#FAFBFD] p-4 dark:border-slate-800 dark:bg-slate-950"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-semibold text-[#0B1220] dark:text-white">
                      {act.title}
                    </p>
                    <span className="font-mono text-[11px] text-[#1D4ED8] dark:text-blue-400">
                      {act.impact}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {act.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Schema.org Graph Relationships
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700 dark:text-slate-300">
                  {auditResult.schemaGraphTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Target AI Answer Prompts
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700 dark:text-slate-300">
                  {auditResult.targetPrompts.map((prompt, i) => (
                    <li key={i}>{prompt}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
