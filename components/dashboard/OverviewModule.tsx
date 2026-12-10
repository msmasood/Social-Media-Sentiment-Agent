'use client';

import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import {
  ASPECT_SENTIMENTS,
  CRISIS_ALERTS,
  EMOTION_BREAKDOWN,
  TIMELINE_DATA,
  TREND_CLUSTERS,
} from '@/lib/demo-data';
import { useTheme } from '@/components/providers/ThemeProvider';
import { cn, formatCompactNumber, formatSignedScore } from '@/lib/utils';

interface OverviewModuleProps {
  timeframe: '7D' | '30D' | '90D';
  onNavigate: (tab: string) => void;
}

export default function OverviewModule({ timeframe, onNavigate }: OverviewModuleProps) {
  const { theme } = useTheme();
  const [chartMode, setChartMode] = useState<'sentiment' | 'volume'>('sentiment');
  const series = TIMELINE_DATA[timeframe];
  const latest = series[series.length - 1];
  const first = series[0];
  const sentimentDelta = latest.netSentiment - first.netSentiment;
  const totalVolume = series.reduce((sum, pt) => sum + pt.volume, 0);
  const topTrend = TREND_CLUSTERS[1];
  const openAlerts = CRISIS_ALERTS.filter((a) => a.status !== 'Resolved').length;

  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="space-y-8">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Net Sentiment Score · {timeframe}
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <p className="font-mono text-3xl font-semibold text-[#0B1220] tabular-nums dark:text-white">
              {formatSignedScore(latest.netSentiment)}
            </p>
            <span className="font-mono text-xs font-medium text-emerald-700 tabular-nums dark:text-emerald-400">
              {sentimentDelta >= 0 ? `+${sentimentDelta}` : sentimentDelta} pts vs. start
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {latest.positive}% positive · {latest.neutral}% neutral · {latest.negative}% negative
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Analyzed Mentions · {timeframe}
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <p className="font-mono text-3xl font-semibold text-[#0B1220] tabular-nums dark:text-white">
              {formatCompactNumber(totalVolume)}
            </p>
            <span className="font-mono text-xs font-medium text-slate-600 tabular-nums dark:text-slate-400">
              5 channels
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            X, LinkedIn, Reddit, YouTube, and earned news streams
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Fastest Emerging Trend
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <p className="font-mono text-3xl font-semibold text-[#1D4ED8] tabular-nums dark:text-blue-400">
              +{topTrend.velocityPct}%
            </p>
            <span className="font-mono text-xs font-medium text-slate-600 tabular-nums dark:text-slate-400">
              {topTrend.lifecycle}
            </span>
          </div>
          <p className="mt-2 truncate text-xs text-slate-500 dark:text-slate-400">
            {topTrend.topic}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Anomaly Alerts
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <p className="font-mono text-3xl font-semibold text-[#0B1220] tabular-nums dark:text-white">
              {openAlerts}
            </p>
            <span className="font-mono text-xs font-medium text-red-700 tabular-nums dark:text-red-400">
              1 Critical · 1 Elevated
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('crisis')}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline dark:text-blue-400"
          >
            Inspect Crisis Response Room
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Chart + Emotion Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
                Sentiment &amp; Conversation Trajectory
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Aggregated polarity index and daily mention volume across monitored channels
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[#F3F5F9] p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setChartMode('sentiment')}
                className={cn(
                  'rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                  chartMode === 'sentiment'
                    ? 'bg-white text-[#0B1220] shadow-xs dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 hover:text-[#0B1220] dark:text-slate-300 dark:hover:text-white'
                )}
              >
                Net Sentiment
              </button>
              <button
                type="button"
                onClick={() => setChartMode('volume')}
                className={cn(
                  'rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                  chartMode === 'volume'
                    ? 'bg-white text-[#0B1220] shadow-xs dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 hover:text-[#0B1220] dark:text-slate-300 dark:hover:text-white'
                )}
              >
                Mention Volume
              </button>
            </div>
          </div>

          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="cobaltFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                    border: `1px solid ${gridColor}`,
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: isDark ? '#F8FAFC' : '#0B1220',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={chartMode === 'sentiment' ? 'netSentiment' : 'volume'}
                  name={chartMode === 'sentiment' ? 'Net Sentiment Score' : 'Mention Volume'}
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#cobaltFill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 8-Emotion Forensics Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-baseline justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              8-Emotion Taxonomy
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('sentiment')}
              className="text-xs font-medium text-[#1D4ED8] hover:underline dark:text-blue-400"
            >
              Full Explorer
            </button>
          </div>

          <div className="mt-4 space-y-3.5">
            {EMOTION_BREAKDOWN.map((item) => (
              <div key={item.emotion}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {item.emotion}
                  </span>
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {item.share.toFixed(1)}%
                    </span>
                    <span
                      className={cn(
                        'w-12 text-right',
                        item.delta >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      )}
                    >
                      {item.delta >= 0 ? `+${item.delta.toFixed(1)}` : item.delta.toFixed(1)}
                    </span>
                  </div>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={cn(
                      'h-full rounded-full',
                      item.polarity === 'Positive'
                        ? 'bg-[#2563EB]'
                        : item.polarity === 'Neutral'
                          ? 'bg-slate-400'
                          : 'bg-red-600'
                    )}
                    style={{ width: `${Math.min(item.share * 3, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Aspect Sentiment Breakdown Table + Quick Lab Jump */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white xl:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
                Aspect-Level Sentiment Drivers
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Granular topic polarity isolated by the Sentiment &amp; Emotion Forensics Agent
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('agents')}
              className="rounded-lg bg-[#0B1220] px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              Run Live Agent Audit
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#FAFBFD] text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  <th className="px-6 py-3">Aspect</th>
                  <th className="px-4 py-3 text-right">Net Score</th>
                  <th className="px-4 py-3 text-right">Mentions</th>
                  <th className="px-6 py-3">Primary Narrative Driver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ASPECT_SENTIMENTS.map((row) => (
                  <tr
                    key={row.aspect}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-3.5 font-medium text-[#0B1220] dark:text-slate-100 whitespace-nowrap">
                      {row.aspect}
                    </td>
                    <td
                      className={cn(
                        'px-4 py-3.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap',
                        row.score >= 60
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : row.score >= 40
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-red-700 dark:text-red-400'
                      )}
                    >
                      {formatSignedScore(row.score)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap dark:text-slate-400">
                      {row.mentions.toLocaleString()}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {row.keyDriver}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Synthesized Agent Briefings Sidebar */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
            Specialist Agent Briefings
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Jump directly into active labs and executive workflows
          </p>

          <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-800">
            <div className="pb-4">
              <p className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400">
                Live Stream &amp; Rules · Active
              </p>
              <p className="mt-1 text-sm font-medium text-[#0B1220] dark:text-slate-100">
                Real-time mention simulator evaluating 4 custom threshold rules.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('livestream')}
                className="mt-2 text-xs font-semibold text-slate-700 hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:text-blue-400"
              >
                Open Live Stream &amp; Rules →
              </button>
            </div>

            <div className="py-4">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Multimodal &amp; Slang Labs · Ready
              </p>
              <p className="mt-1 text-sm font-medium text-[#0B1220] dark:text-slate-100">
                Analyze visual social creatives and Roman Urdu / Arabic dialects live.
              </p>
              <div className="mt-2 flex gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('visual')}
                  className="text-xs font-semibold text-slate-700 hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:text-blue-400"
                >
                  Visual Lab →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('multilingual')}
                  className="text-xs font-semibold text-slate-700 hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:text-blue-400"
                >
                  Slang Lab →
                </button>
              </div>
            </div>

            <div className="pt-4">
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                Executive Publishing · Board Ready
              </p>
              <p className="mt-1 text-sm font-medium text-[#0B1220] dark:text-slate-100">
                Synthesize and print Q4 leadership dossiers with GEO citations.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="mt-2 text-xs font-semibold text-slate-700 hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:text-blue-400"
              >
                Open Report Studio →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
