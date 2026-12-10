'use client';

import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Search } from 'lucide-react';
import {
  ASPECT_SENTIMENTS,
  EMOTION_BREAKDOWN,
  SOCIAL_MENTIONS,
} from '@/lib/demo-data';
import { useTheme } from '@/components/providers/ThemeProvider';
import type { SocialChannel } from '@/lib/types';
import { cn, formatCompactNumber, formatSignedScore } from '@/lib/utils';

type SubView = 'stream' | 'aspects' | 'emotions';

export default function SentimentExplorerModule() {
  const { theme } = useTheme();
  const [subView, setSubView] = useState<SubView>('stream');
  const [query, setQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState<'All' | SocialChannel>('All');
  const [polarityFilter, setPolarityFilter] = useState<'All' | 'Positive' | 'Neutral' | 'Negative'>(
    'All'
  );
  const [sarcasmOnly, setSarcasmOnly] = useState(false);

  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1E293B' : '#E2E8F0';
  const axisColor = isDark ? '#94A3B8' : '#64748B';

  const filteredMentions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SOCIAL_MENTIONS.filter((m) => {
      if (channelFilter !== 'All' && m.channel !== channelFilter) return false;
      if (polarityFilter !== 'All' && m.sentiment !== polarityFilter) return false;
      if (sarcasmOnly && !m.sarcasmDetected) return false;
      if (
        q &&
        !m.text.toLowerCase().includes(q) &&
        !m.author.toLowerCase().includes(q) &&
        !m.aspect.toLowerCase().includes(q) &&
        !m.emotion.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, channelFilter, polarityFilter, sarcasmOnly]);

  function exportCsv() {
    const headers = ['Author', 'Channel', 'Aspect', 'Emotion', 'Sentiment', 'Score', 'Sarcasm', 'Text'];
    const rows = filteredMentions.map((m) => [
      m.author,
      m.channel,
      m.aspect,
      m.emotion,
      m.sentiment,
      String(m.score),
      m.sarcasmDetected ? 'Yes' : 'No',
      `"${m.text.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pulsetact-sentiment-mentions.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
          {[
            { id: 'stream', label: 'Mention Stream' },
            { id: 'aspects', label: 'Aspect Matrix' },
            { id: 'emotions', label: '8-Emotion Radar' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubView(tab.id as SubView)}
              className={cn(
                'rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                subView === tab.id
                  ? 'bg-white text-[#0B1220] shadow-xs dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 hover:text-[#0B1220] dark:text-slate-300 dark:hover:text-white'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-slate-300 hover:text-[#0B1220] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-white whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV ({filteredMentions.length})
        </button>
      </div>

      {subView === 'stream' && (
        <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter mentions by text, author, aspect, or emotion..."
                className="w-full rounded-lg border border-slate-200 bg-[#FAFBFD] py-2 pr-3 pl-9 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <select
              aria-label="Filter by channel"
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value as 'All' | SocialChannel)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="All">All Channels</option>
              <option value="X">X</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Reddit">Reddit</option>
              <option value="YouTube">YouTube</option>
              <option value="News">News</option>
            </select>

            <select
              aria-label="Filter by sentiment polarity"
              value={polarityFilter}
              onChange={(e) =>
                setPolarityFilter(e.target.value as 'All' | 'Positive' | 'Neutral' | 'Negative')
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="All">All Polarity</option>
              <option value="Positive">Positive</option>
              <option value="Neutral">Neutral</option>
              <option value="Negative">Negative</option>
            </select>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
              <input
                type="checkbox"
                checked={sarcasmOnly}
                onChange={(e) => setSarcasmOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#1D4ED8]"
              />
              Sarcasm flagged
            </label>
          </div>

          {filteredMentions.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-semibold text-[#0B1220] dark:text-white">
                No mentions match your filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setChannelFilter('All');
                  setPolarityFilter('All');
                  setSarcasmOnly(false);
                }}
                className="mt-3 text-xs font-semibold text-[#1D4ED8] hover:underline dark:text-blue-400"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#FAFBFD] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                    <th className="px-5 py-3">Author &amp; Channel</th>
                    <th className="px-4 py-3">Mention</th>
                    <th className="px-4 py-3">Aspect &amp; Emotion</th>
                    <th className="px-4 py-3 text-right">Engagement</th>
                    <th className="px-5 py-3 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredMentions.map((mention) => (
                    <tr
                      key={mention.id}
                      className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="font-semibold text-[#0B1220] dark:text-white">
                          {mention.author}
                        </p>
                        <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                          {mention.channel} · {formatCompactNumber(mention.followers)} reach ·{' '}
                          {mention.timestamp}
                        </p>
                      </td>
                      <td className="max-w-md px-4 py-4 leading-relaxed text-slate-700 dark:text-slate-300">
                        <p>{mention.text}</p>
                        {mention.sarcasmDetected && (
                          <p className="mt-1 font-mono text-[11px] font-medium text-amber-700 dark:text-amber-400">
                            Sarcasm detected &amp; polarity inverted by Forensics Agent
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <p className="font-medium text-[#0B1220] dark:text-slate-100">
                          {mention.aspect}
                        </p>
                        <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                          {mention.emotion}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap dark:text-slate-300">
                        {mention.engagement.toLocaleString()}
                      </td>
                      <td
                        className={cn(
                          'px-5 py-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap',
                          mention.sentiment === 'Positive'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : mention.sentiment === 'Negative'
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-slate-600 dark:text-slate-400'
                        )}
                      >
                        {formatSignedScore(mention.score)} · {mention.sentiment}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {subView === 'aspects' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Net Sentiment by Product &amp; Brand Aspect
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Scores range from -100 to +100 across 22,720 classified entity mentions
            </p>
            <div className="mt-5 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={ASPECT_SENTIMENTS}
                  layout="vertical"
                  margin={{ top: 5, right: 24, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: axisColor, fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="aspect"
                    width={150}
                    tick={{ fill: isDark ? '#E2E8F0' : '#0B1220', fontSize: 12 }}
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
                  <Bar
                    dataKey="score"
                    name="Net Score"
                    fill="#2563EB"
                    radius={[0, 4, 4, 0]}
                    animationDuration={220}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Aspect Polarity Breakdown
            </h3>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {ASPECT_SENTIMENTS.map((item) => (
                <div key={item.aspect} className="py-3.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-semibold text-[#0B1220] dark:text-slate-100">
                      {item.aspect}
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums dark:text-slate-400">
                      {item.positiveShare}% pos · {item.negativeShare}% neg
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {item.keyDriver}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subView === 'emotions' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Emotional Signature Radar
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Relative share (%) across all eight cognitive emotion axes
            </p>
            <div className="mt-4 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={EMOTION_BREAKDOWN}>
                  <PolarGrid stroke={isDark ? '#334155' : '#CBD5E1'} />
                  <PolarAngleAxis
                    dataKey="emotion"
                    tick={{ fill: isDark ? '#E2E8F0' : '#0B1220', fontSize: 12 }}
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
                  <Radar
                    name="Share %"
                    dataKey="share"
                    stroke="#2563EB"
                    fill="#2563EB"
                    fillOpacity={0.26}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              30-Day Emotion Shift Ledger
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2.5">Emotion</th>
                    <th className="py-2.5">Polarity Group</th>
                    <th className="py-2.5 text-right">Share</th>
                    <th className="py-2.5 text-right">30d Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {EMOTION_BREAKDOWN.map((row) => (
                    <tr key={row.emotion}>
                      <td className="py-3 font-semibold text-[#0B1220] dark:text-slate-100">
                        {row.emotion}
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-400">{row.polarity}</td>
                      <td className="py-3 text-right font-mono font-semibold text-[#0B1220] tabular-nums dark:text-white">
                        {row.share.toFixed(1)}%
                      </td>
                      <td
                        className={cn(
                          'py-3 text-right font-mono font-semibold tabular-nums',
                          row.delta >= 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-red-700 dark:text-red-400'
                        )}
                      >
                        {row.delta >= 0 ? `+${row.delta.toFixed(1)}%` : `${row.delta.toFixed(1)}%`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
