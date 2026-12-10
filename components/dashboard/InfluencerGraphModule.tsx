'use client';

import { useEffect, useState } from 'react';
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { INITIAL_INFLUENCERS, type InfluencerProfile } from '@/lib/phase2-data';
import { useTheme } from '@/components/providers/ThemeProvider';
import { cn, formatCompactNumber, formatSignedScore } from '@/lib/utils';

const INFLUENCER_STORAGE_KEY = 'pulsetact_influencers_v1';

export default function InfluencerGraphModule() {
  const { theme } = useTheme();
  const [influencers, setInfluencers] = useState<InfluencerProfile[]>(INITIAL_INFLUENCERS);
  const [statusFilter, setStatusFilter] = useState<'All' | InfluencerProfile['outreachStatus']>(
    'All'
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(INFLUENCER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as InfluencerProfile[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setInfluencers(parsed);
        }
      }
    } catch {
      // Fallback to initial list
    }
  }, []);

  function updateOutreach(id: string, next: InfluencerProfile['outreachStatus']) {
    setInfluencers((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, outreachStatus: next } : item
      );
      try {
        localStorage.setItem(INFLUENCER_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore quota issues
      }
      return updated;
    });
  }

  const visible =
    statusFilter === 'All'
      ? influencers
      : influencers.filter((item) => item.outreachStatus === statusFilter);

  const chartData = visible.map((inf) => ({
    name: inf.name,
    reachK: Math.round(inf.followers / 1000),
    sentiment: inf.netSentimentImpact,
    authenticity: inf.authenticityScore,
  }));

  const gridStroke = theme === 'dark' ? '#1E293B' : '#E2E8F0';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
          {(['All', 'Priority Partner', 'Engage', 'Monitor', 'Flagged'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                statusFilter === status
                  ? 'bg-white text-[#0B1220] shadow-xs dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 hover:text-[#0B1220] dark:text-slate-300 dark:hover:text-white'
              )}
            >
              {status}
            </button>
          ))}
        </div>

        <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {influencers.filter((i) => i.botRisk === 'High').length} coordinated/bot cluster flagged
        </p>
      </div>

      {/* Influence Quadrant Scatter Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-slate-100">
          Amplifier Reach (K Followers) vs. Net Sentiment Impact
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Bubble size reflects account authenticity score (0–100) to separate genuine leaders from
          coordinated noise
        </p>

        <div className="mt-5 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 12, right: 20, bottom: 8, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis
                type="number"
                dataKey="reachK"
                name="Reach"
                unit="K"
                tick={{ fill: axisColor, fontSize: 12 }}
              />
              <YAxis
                type="number"
                dataKey="sentiment"
                name="Net Sentiment"
                domain={[-100, 100]}
                tick={{ fill: axisColor, fontSize: 12 }}
              />
              <ZAxis type="number" dataKey="authenticity" range={[80, 420]} name="Authenticity" />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#0F172A' : '#FFFFFF',
                  border: `1px solid ${gridStroke}`,
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: theme === 'dark' ? '#F8FAFC' : '#0B1220',
                }}
              />
              <Scatter
                name="Narrative Amplifiers"
                data={chartData}
                fill="#2563EB"
                animationDuration={220}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Creator & Bot Risk Directory */}
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#FAFBFD] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <th className="px-5 py-3.5">Voice &amp; Channel</th>
                <th className="px-4 py-3.5 text-right">Reach</th>
                <th className="px-4 py-3.5 text-right">Sentiment Impact</th>
                <th className="px-4 py-3.5 text-right">Authenticity</th>
                <th className="px-4 py-3.5">Recent Narrative</th>
                <th className="px-5 py-3.5 text-right">Outreach Pipeline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visible.map((inf) => (
                <tr key={inf.id} className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4 whitespace-nowrap">
                    <p className="font-semibold text-[#0B1220] dark:text-slate-100">{inf.name}</p>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                      {inf.handle} · {inf.channel} · {inf.category}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                    {formatCompactNumber(inf.followers)}
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {inf.engagementRate}% eng.
                    </p>
                  </td>
                  <td
                    className={cn(
                      'px-4 py-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap',
                      inf.netSentimentImpact >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-red-700 dark:text-red-400'
                    )}
                  >
                    {formatSignedScore(inf.netSentimentImpact)}
                  </td>
                  <td className="px-4 py-4 text-right font-mono tabular-nums whitespace-nowrap">
                    <p className="font-semibold text-[#0B1220] dark:text-slate-100">
                      {inf.authenticityScore}/100
                    </p>
                    <p
                      className={cn(
                        'mt-0.5 text-[11px] font-medium',
                        inf.botRisk === 'High'
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      )}
                    >
                      Bot risk: {inf.botRisk}
                    </p>
                  </td>
                  <td className="max-w-xs px-4 py-4 leading-relaxed text-slate-600 dark:text-slate-300">
                    {inf.recentNarrative}
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <select
                      aria-label={`Outreach status for ${inf.name}`}
                      value={inf.outreachStatus}
                      onChange={(e) =>
                        updateOutreach(
                          inf.id,
                          e.target.value as InfluencerProfile['outreachStatus']
                        )
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    >
                      <option value="Priority Partner">Priority Partner</option>
                      <option value="Engage">Engage</option>
                      <option value="Monitor">Monitor</option>
                      <option value="Flagged">Flagged</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
