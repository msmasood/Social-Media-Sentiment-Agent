'use client';

import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TREND_CLUSTERS } from '@/lib/demo-data';
import { useTheme } from '@/components/providers/ThemeProvider';
import type { TrendLifecycle } from '@/lib/types';
import { cn, formatSignedScore } from '@/lib/utils';

export default function TrendRadarModule() {
  const { theme } = useTheme();
  const [stageFilter, setStageFilter] = useState<'All' | TrendLifecycle>('All');

  const filtered =
    stageFilter === 'All'
      ? TREND_CLUSTERS
      : TREND_CLUSTERS.filter((item) => item.lifecycle === stageFilter);

  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const axisTick = isDark ? '#94A3B8' : '#64748B';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
          {(['All', 'Emerging', 'Accelerating', 'Peak', 'Declining'] as const).map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(stage)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                stageFilter === stage
                  ? 'bg-white text-[#0B1220] shadow-xs dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 hover:text-[#0B1220] dark:text-slate-300 dark:hover:text-white'
              )}
            >
              {stage}
            </button>
          ))}
        </div>

        <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {filtered.length} active narrative clusters
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
          24-Hour Narrative Velocity Index (%)
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Topic growth rate tracked by the Trend Velocity &amp; Forecasting Agent across monitored
          social graphs
        </p>

        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={filtered} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="hashtag" tick={{ fill: axisTick, fontSize: 12 }} />
              <YAxis tick={{ fill: axisTick, fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  border: `1px solid ${gridStroke}`,
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: isDark ? '#F8FAFC' : '#0B1220',
                }}
              />
              <Bar
                dataKey="velocityPct"
                name="24h Velocity %"
                fill="#2563EB"
                radius={[4, 4, 0, 0]}
                animationDuration={220}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((cluster) => (
          <article
            key={cluster.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono font-medium text-[#1D4ED8] dark:text-blue-400">
                  {cluster.hashtag}
                </span>
                <span>
                  {cluster.lifecycle} · Lead: {cluster.leadChannel}
                </span>
              </div>

              <h3 className="mt-2 font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                {cluster.topic}
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {cluster.summary}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-4 border-t border-slate-100 pt-4 font-mono text-xs tabular-nums dark:border-slate-800">
              <div>
                <p className="font-sans text-slate-500 dark:text-slate-400">24h Velocity</p>
                <p
                  className={cn(
                    'mt-0.5 text-sm font-semibold',
                    cluster.velocityPct >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-700 dark:text-red-400'
                  )}
                >
                  {cluster.velocityPct >= 0 ? `+${cluster.velocityPct}%` : `${cluster.velocityPct}%`}
                </p>
              </div>
              <div>
                <p className="font-sans text-slate-500 dark:text-slate-400">Mentions (24h)</p>
                <p className="mt-0.5 text-sm font-semibold text-[#0B1220] dark:text-white">
                  {cluster.mentions24h.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="font-sans text-slate-500 dark:text-slate-400">Projected Peak</p>
                <p className="mt-0.5 text-sm font-semibold text-[#0B1220] dark:text-white">
                  {cluster.projectedPeak}
                </p>
              </div>
            </div>

            <p className="mt-3 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              Cluster Net Sentiment: {formatSignedScore(cluster.netSentiment)}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
