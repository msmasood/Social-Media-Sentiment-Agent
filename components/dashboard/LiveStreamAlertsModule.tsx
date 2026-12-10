'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, Trash2, Zap } from 'lucide-react';
import {
  INITIAL_ALERT_RULES,
  LIVE_STREAM_POOL,
  type AlertRule,
  type LiveStreamItem,
} from '@/lib/phase2-data';
import type { CrisisSeverity, SocialChannel } from '@/lib/types';
import { cn, formatSignedScore } from '@/lib/utils';

const RULES_STORAGE_KEY = 'pulsetact_alert_rules_v1';

function evaluateRules(
  post: Omit<LiveStreamItem, 'id' | 'receivedAt' | 'matchedRules'>,
  rules: AlertRule[]
): string[] {
  const matched: string[] = [];
  const lowerText = post.text.toLowerCase();

  for (const rule of rules) {
    if (!rule.enabled) continue;
    if (rule.channel !== 'All' && rule.channel !== post.channel) continue;

    if (rule.metric === 'sentiment_below') {
      const threshold = Number(rule.thresholdValue);
      if (!Number.isNaN(threshold) && post.score <= threshold) {
        matched.push(rule.name);
      }
    } else if (rule.metric === 'keyword_match') {
      const keywords = rule.thresholdValue
        .split(',')
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean);
      if (keywords.some((kw) => lowerText.includes(kw))) {
        matched.push(rule.name);
      }
    } else if (rule.metric === 'velocity_spike' && post.score <= -50) {
      matched.push(rule.name);
    }
  }

  return matched;
}

export default function LiveStreamAlertsModule() {
  const [rules, setRules] = useState<AlertRule[]>(INITIAL_ALERT_RULES);
  const [streamItems, setStreamItems] = useState<LiveStreamItem[]>(() =>
    LIVE_STREAM_POOL.slice(0, 4).map((item, idx) => ({
      ...item,
      id: `init-${idx}`,
      receivedAt: `${idx + 1}m ago`,
      matchedRules: evaluateRules(item, INITIAL_ALERT_RULES),
    }))
  );
  const [streaming, setStreaming] = useState(true);
  const [poolCursor, setPoolCursor] = useState(4);

  // New rule builder form state
  const [ruleName, setRuleName] = useState('');
  const [ruleChannel, setRuleChannel] = useState<'All' | SocialChannel>('All');
  const [ruleMetric, setRuleMetric] = useState<AlertRule['metric']>('keyword_match');
  const [ruleThreshold, setRuleThreshold] = useState('');
  const [ruleSeverity, setRuleSeverity] = useState<CrisisSeverity>('Elevated');
  const [ruleError, setRuleError] = useState('');

  const rulesRef = useRef(rules);
  rulesRef.current = rules;

  useEffect(() => {
    try {
      const stored = localStorage.getItem(RULES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as AlertRule[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRules(parsed);
        }
      }
    } catch {
      // Fallback to initial rules
    }
  }, []);

  function persistRules(next: AlertRule[]) {
    setRules(next);
    try {
      localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  }

  function pushNextMention(forceCrisis = false) {
    const template = forceCrisis
      ? {
          author: 'Enterprise Ops Watch',
          handle: '@ops_alert_feed',
          channel: 'X' as SocialChannel,
          text: 'Sudden spike in webhook timeout and API outage reports across EU and US agency workspaces—customers reporting throttling errors.',
          sentiment: 'Negative' as const,
          score: -82,
          emotion: 'Anger' as const,
        }
      : LIVE_STREAM_POOL[poolCursor % LIVE_STREAM_POOL.length];

    if (!forceCrisis) {
      setPoolCursor((c) => c + 1);
    }

    const matched = evaluateRules(template, rulesRef.current);
    const entry: LiveStreamItem = {
      ...template,
      id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      receivedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      matchedRules: matched,
    };

    setStreamItems((prev) => [entry, ...prev].slice(0, 18));

    if (matched.length > 0) {
      setRules((prev) => {
        const updated = prev.map((r) =>
          matched.includes(r.name) ? { ...r, triggerCount: r.triggerCount + 1 } : r
        );
        try {
          localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage error
        }
        return updated;
      });
    }
  }

  useEffect(() => {
    if (!streaming) return;
    const timer = window.setInterval(() => {
      pushNextMention(false);
    }, 4500);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streaming, poolCursor]);

  function handleCreateRule(e: React.FormEvent) {
    e.preventDefault();
    setRuleError('');
    if (!ruleName.trim() || !ruleThreshold.trim()) {
      setRuleError('Provide both a rule name and a threshold or comma-separated keywords.');
      return;
    }

    const nextRule: AlertRule = {
      id: `rule-${Date.now()}`,
      name: ruleName.trim(),
      channel: ruleChannel,
      metric: ruleMetric,
      thresholdValue: ruleThreshold.trim(),
      severity: ruleSeverity,
      enabled: true,
      triggerCount: 0,
    };

    persistRules([nextRule, ...rules]);
    setRuleName('');
    setRuleThreshold('');
  }

  const triggeredCount = streamItems.filter((item) => item.matchedRules.length > 0).length;

  return (
    <div className="space-y-6">
      {/* Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-slate-100">
            Live Ingestion Stream &amp; Rule Engine
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            State: {streaming ? 'Streaming active (every 4.5s)' : 'Paused'} ·{' '}
            <span className="font-mono tabular-nums">{streamItems.length}</span> buffered mentions ·{' '}
            <span className="font-mono tabular-nums">{triggeredCount}</span> rule matches
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setStreaming((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#FAFBFD] px-3.5 py-2 text-xs font-semibold text-[#0B1220] transition-colors hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 whitespace-nowrap"
          >
            {streaming ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause Stream
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Resume Stream
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => pushNextMention(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-800 whitespace-nowrap"
          >
            <Zap className="h-3.5 w-3.5" />
            Simulate Crisis Burst
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Live Incoming Stream */}
        <div className="rounded-xl border border-slate-200 bg-white xl:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-slate-100">
              Real-Time Social Signal Feed
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Auto-evaluated against {rules.filter((r) => r.enabled).length} active rules
            </span>
          </div>

          <div className="max-h-[600px] divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
            {streamItems.map((item) => (
              <article
                key={item.id}
                className={cn(
                  'p-4 transition-colors',
                  item.matchedRules.length > 0
                    ? 'bg-red-50/50 dark:bg-red-950/20'
                    : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <p className="font-semibold text-[#0B1220] dark:text-slate-100">
                    {item.author}
                    <span className="mx-1.5 font-normal text-slate-400">·</span>
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      {item.channel} · {item.receivedAt}
                    </span>
                  </p>
                  <span
                    className={cn(
                      'font-mono font-semibold tabular-nums',
                      item.sentiment === 'Positive'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : item.sentiment === 'Negative'
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-slate-600 dark:text-slate-400'
                    )}
                  >
                    {formatSignedScore(item.score)} · {item.emotion}
                  </span>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {item.text}
                </p>

                {item.matchedRules.length > 0 && (
                  <p className="mt-2 font-mono text-[11px] font-semibold text-red-700 dark:text-red-400">
                    Alert Triggered: {item.matchedRules.join(' / ')}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>

        {/* Custom Alert Rules Builder */}
        <div className="space-y-6 xl:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-slate-100">
              Create Custom Alert Rule
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Trigger automated escalation when live stream mentions match thresholds
            </p>

            <form onSubmit={handleCreateRule} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="rule-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Rule Name
                </label>
                <input
                  id="rule-name"
                  type="text"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  placeholder="e.g., Checkout Latency Warning"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="rule-channel"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Channel
                  </label>
                  <select
                    id="rule-channel"
                    value={ruleChannel}
                    onChange={(e) => setRuleChannel(e.target.value as 'All' | SocialChannel)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="All">All Channels</option>
                    <option value="X">X</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Reddit">Reddit</option>
                    <option value="YouTube">YouTube</option>
                    <option value="News">News</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rule-severity"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Severity
                  </label>
                  <select
                    id="rule-severity"
                    value={ruleSeverity}
                    onChange={(e) => setRuleSeverity(e.target.value as CrisisSeverity)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="Critical">Critical</option>
                    <option value="Elevated">Elevated</option>
                    <option value="Watch">Watch</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rule-metric"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Condition
                  </label>
                  <select
                    id="rule-metric"
                    value={ruleMetric}
                    onChange={(e) => setRuleMetric(e.target.value as AlertRule['metric'])}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="keyword_match">Keyword Match</option>
                    <option value="sentiment_below">Sentiment Score &le;</option>
                    <option value="velocity_spike">Negative Burst</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rule-threshold"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {ruleMetric === 'keyword_match' ? 'Keywords (comma list)' : 'Threshold'}
                  </label>
                  <input
                    id="rule-threshold"
                    type="text"
                    value={ruleThreshold}
                    onChange={(e) => setRuleThreshold(e.target.value)}
                    placeholder={ruleMetric === 'keyword_match' ? 'bug, outage, refund' : '-40'}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              {ruleError && (
                <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
                  {ruleError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
              >
                <Plus className="h-3.5 w-3.5" />
                Save Alert Rule
              </button>
            </form>
          </div>

          {/* Active Rules Ledger */}
          <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-slate-100">
                Configured Alert Rules ({rules.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {rules.map((rule) => (
                <div key={rule.id} className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={rule.enabled}
                        onChange={() =>
                          persistRules(
                            rules.map((r) =>
                              r.id === rule.id ? { ...r, enabled: !r.enabled } : r
                            )
                          )
                        }
                        aria-label={`Toggle ${rule.name}`}
                        className="h-3.5 w-3.5 accent-[#1D4ED8]"
                      />
                      <span
                        className={cn(
                          'font-semibold',
                          rule.enabled
                            ? 'text-[#0B1220] dark:text-slate-100'
                            : 'text-slate-400 line-through'
                        )}
                      >
                        {rule.name}
                      </span>
                    </div>
                    <p className="mt-1 pl-5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {rule.severity} · {rule.channel} · {rule.thresholdValue} ·{' '}
                      <span className="tabular-nums">{rule.triggerCount} hits</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => persistRules(rules.filter((r) => r.id !== rule.id))}
                    aria-label={`Delete ${rule.name}`}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-700 dark:hover:bg-slate-800 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
