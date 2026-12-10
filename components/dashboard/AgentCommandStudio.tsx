'use client';

import { useEffect, useState } from 'react';
import { Download, Loader2, Play, RotateCcw } from 'lucide-react';
import { AGENT_CATALOG, SAMPLE_AGENT_DATASETS } from '@/lib/demo-data';
import type { AgentId, MultiAgentRunResult } from '@/lib/types';
import { cn, formatSignedScore } from '@/lib/utils';

const STORAGE_KEY = 'pulsetact_agent_runs_v1';

export default function AgentCommandStudio() {
  const [brandName, setBrandName] = useState(SAMPLE_AGENT_DATASETS[0].brandName);
  const [industry, setIndustry] = useState(SAMPLE_AGENT_DATASETS[0].industry);
  const [postsText, setPostsText] = useState(SAMPLE_AGENT_DATASETS[0].posts.join('\n'));
  const [selectedAgents, setSelectedAgents] = useState<AgentId[]>([
    'sentiment',
    'trends',
    'crisis',
    'competitor',
    'geo',
    'strategy',
  ]);
  const [activeDatasetId, setActiveDatasetId] = useState(SAMPLE_AGENT_DATASETS[0].id);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [activeResult, setActiveResult] = useState<MultiAgentRunResult | null>(null);
  const [history, setHistory] = useState<MultiAgentRunResult[]>([]);
  const [activeOutputTab, setActiveOutputTab] = useState<AgentId>('strategy');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MultiAgentRunResult[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHistory(parsed);
          setActiveResult(parsed[0]);
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  function loadDataset(id: string) {
    const ds = SAMPLE_AGENT_DATASETS.find((item) => item.id === id);
    if (!ds) return;
    setActiveDatasetId(ds.id);
    setBrandName(ds.brandName);
    setIndustry(ds.industry);
    setPostsText(ds.posts.join('\n'));
    setError('');
  }

  function toggleAgent(agentId: AgentId) {
    setSelectedAgents((prev) =>
      prev.includes(agentId) ? prev.filter((id) => id !== agentId) : [...prev, agentId]
    );
  }

  async function handleRunPipeline() {
    setError('');
    const posts = postsText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (!brandName.trim()) {
      setError('Enter a brand or entity name before dispatching agents.');
      return;
    }
    if (posts.length === 0) {
      setError('Paste at least one social media post (one per line) to analyze.');
      return;
    }
    if (selectedAgents.length === 0) {
      setError('Select at least one specialist agent to dispatch.');
      return;
    }

    setRunning(true);
    try {
      const response = await fetch('/api/agents/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: brandName.trim(),
          industry: industry.trim(),
          posts,
          selectedAgents,
        }),
      });
      const data = await response.json();

      if (!response.ok || data.status === 'error') {
        throw new Error(data.error || `Multi-agent run failed (${response.status})`);
      }

      const run = data.run as MultiAgentRunResult;
      setActiveResult(run);
      const preferredTab = selectedAgents.includes('strategy') ? 'strategy' : selectedAgents[0];
      setActiveOutputTab(preferredTab);

      setHistory((prev) => {
        const next = [run, ...prev].slice(0, 8);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota issues
        }
        return next;
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete the multi-agent run. Please try again.'
      );
    } finally {
      setRunning(false);
    }
  }

  function handleExportJson() {
    if (!activeResult) return;
    const blob = new Blob([JSON.stringify(activeResult, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulsetact-${activeResult.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const parsedLineCount = postsText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Corpus Editor */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
                Social Corpus Input
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Load an industry scenario or paste live posts from X, Reddit, LinkedIn, or reviews
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {parsedLineCount} posts queued
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {SAMPLE_AGENT_DATASETS.map((ds) => (
              <button
                key={ds.id}
                type="button"
                onClick={() => loadDataset(ds.id)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                  activeDatasetId === ds.id
                    ? 'bg-[#0B1220] text-white dark:bg-blue-600'
                    : 'border border-slate-200 bg-[#FAFBFD] text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                )}
              >
                {ds.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="agent-brand"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Brand / Entity Name
              </label>
              <input
                id="agent-brand"
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="agent-industry"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Industry Context
              </label>
              <input
                id="agent-industry"
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="agent-posts"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Social Media Posts (one post per line, up to 25)
            </label>
            <textarea
              id="agent-posts"
              rows={7}
              value={postsText}
              onChange={(e) => setPostsText(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-xs leading-relaxed text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              placeholder="Paste social media posts, reviews, or community threads..."
            />
          </div>
        </div>

        {/* Right Specialist Agent Selector */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 xl:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
                  Specialist Agents to Dispatch
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Stage 1 runs specialist agents in parallel · Stage 2 synthesizes executive actions
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAgents(AGENT_CATALOG.map((agent) => agent.id))}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline dark:text-blue-400 whitespace-nowrap"
              >
                Select All
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {AGENT_CATALOG.map((agent) => {
                const checked = selectedAgents.includes(agent.id);
                return (
                  <label
                    key={agent.id}
                    className="flex cursor-pointer items-start gap-3 py-2.5 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAgent(agent.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#1D4ED8]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#0B1220] dark:text-slate-100">
                        {agent.index}. {agent.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {agent.role}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            {error && (
              <p
                role="alert"
                className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
              >
                {error}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleRunPipeline}
                disabled={running}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60 whitespace-nowrap"
              >
                {running ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Running {selectedAgents.length} Agents...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Dispatch {selectedAgents.length} Agents
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => loadDataset(activeDatasetId)}
                disabled={running}
                aria-label="Reset current dataset"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-[#0B1220] dark:border-slate-700 dark:text-slate-300 dark:hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Multi-Agent Output Dossier */}
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Multi-Agent Intelligence Dossier
            </h2>
            {activeResult ? (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {activeResult.brandName} · {activeResult.industry} · {activeResult.postCount} posts
                analyzed · {new Date(activeResult.timestamp).toLocaleTimeString()}
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Dispatch agents above to synthesize live aspect sentiment, trends, crisis risk, and
                executive priorities
              </p>
            )}
          </div>

          {activeResult && (
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300 hover:text-[#0B1220] dark:border-slate-700 dark:text-slate-300 dark:hover:text-white whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
          )}
        </div>

        {running ? (
          <div className="space-y-4 p-6">
            <p className="text-sm font-medium text-[#0B1220] dark:text-white">
              Orchestrating {selectedAgents.length} specialist agents in parallel...
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {selectedAgents.map((id) => (
                <div
                  key={id}
                  className="h-24 animate-pulse rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                >
                  <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="mt-3 h-2.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="mt-2 h-2.5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          </div>
        ) : !activeResult ? (
          <div className="px-6 py-14 text-center">
            <p className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              No live agent dossier generated yet
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Select an industry scenario or paste your own social posts above, then click Dispatch
              Agents to execute the live multi-agent pipeline.
            </p>
            <button
              type="button"
              onClick={handleRunPipeline}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              <Play className="h-3.5 w-3.5" />
              Run First Live Analysis
            </button>
          </div>
        ) : (
          <div className="p-6">
            <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-4 dark:border-slate-800">
              {AGENT_CATALOG.filter((a) => activeResult.selectedAgents.includes(a.id)).map(
                (agent) => (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setActiveOutputTab(agent.id)}
                    className={cn(
                      'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                      activeOutputTab === agent.id
                        ? 'bg-[#0B1220] text-white dark:bg-blue-600'
                        : 'bg-[#F3F5F9] text-slate-600 hover:text-[#0B1220] dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white'
                    )}
                  >
                    {agent.index}. {agent.shortName}
                  </button>
                )
              )}
            </div>

            {activeOutputTab === 'strategy' && activeResult.strategyAgent && (
              <div className="mt-6 space-y-6">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Executive Synthesis
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#0B1220] dark:text-slate-100">
                    {activeResult.strategyAgent.executiveSummary}
                  </p>
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-[#FAFBFD] text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                        <th className="px-4 py-3">Priority</th>
                        <th className="px-4 py-3">Owner</th>
                        <th className="px-4 py-3">Recommended Action</th>
                        <th className="px-4 py-3">Expected Impact</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeResult.strategyAgent.prioritizedActions.map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 whitespace-nowrap">
                            {item.priority}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-[#0B1220] dark:text-slate-100 whitespace-nowrap">
                            {item.owner}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                            {item.action}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                            {item.expectedImpact}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeOutputTab === 'sentiment' && activeResult.sentimentAgent && (
              <div className="mt-6 space-y-6">
                <div className="grid grid-cols-2 gap-4 border-b border-slate-200 pb-5 sm:grid-cols-5 dark:border-slate-800">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Net Sentiment</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-[#0B1220] tabular-nums dark:text-white">
                      {formatSignedScore(activeResult.sentimentAgent.overallNetSentiment)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Positive</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                      {activeResult.sentimentAgent.positivePct}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Neutral</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-slate-600 tabular-nums dark:text-slate-400">
                      {activeResult.sentimentAgent.neutralPct}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Negative</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-red-700 tabular-nums dark:text-red-400">
                      {activeResult.sentimentAgent.negativePct}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Dominant Emotion</p>
                    <p className="mt-1 font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                      {activeResult.sentimentAgent.dominantEmotion}
                    </p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeResult.sentimentAgent.summary}
                </p>

                <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-[#FAFBFD] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                        <th className="px-4 py-3">Post</th>
                        <th className="px-3 py-3">Aspect</th>
                        <th className="px-3 py-3">Emotion</th>
                        <th className="px-3 py-3">Sarcasm</th>
                        <th className="px-4 py-3 text-right">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeResult.sentimentAgent.posts.map((post, idx) => (
                        <tr key={idx}>
                          <td className="max-w-md px-4 py-3 text-slate-800 dark:text-slate-200">
                            {post.text}
                          </td>
                          <td className="px-3 py-3 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {post.aspect}
                          </td>
                          <td className="px-3 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {post.emotion}
                          </td>
                          <td className="px-3 py-3 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {post.sarcasmDetected ? 'Yes (Irony)' : 'No'}
                          </td>
                          <td
                            className={cn(
                              'px-4 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap',
                              post.score > 15
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : post.score < -15
                                  ? 'text-red-700 dark:text-red-400'
                                  : 'text-slate-600 dark:text-slate-400'
                            )}
                          >
                            {formatSignedScore(post.score)} · {post.sentiment}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeOutputTab === 'trends' && activeResult.trendAgent && (
              <div className="mt-6 space-y-5">
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeResult.trendAgent.narrativeShift}
                </p>
                <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {activeResult.trendAgent.emergingThemes.map((theme, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0B1220] dark:text-white">
                          {theme.topic}
                        </p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {theme.rationale}
                        </p>
                      </div>
                      <div className="shrink-0 text-right font-mono text-xs tabular-nums">
                        <p className="font-semibold text-[#1D4ED8] dark:text-blue-400">
                          Momentum {theme.momentumScore}/100
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">Stage: {theme.stage}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeOutputTab === 'crisis' && activeResult.crisisAgent && (
              <div className="mt-6 space-y-5">
                <div className="flex flex-wrap items-center gap-6 border-b border-slate-200 pb-4 text-sm dark:border-slate-800">
                  <div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Risk Level: </span>
                    <span
                      className={cn(
                        'font-semibold',
                        activeResult.crisisAgent.riskLevel === 'Critical' ||
                          activeResult.crisisAgent.riskLevel === 'Elevated'
                          ? 'text-red-700 dark:text-red-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      )}
                    >
                      {activeResult.crisisAgent.riskLevel}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Anomaly Flag:{' '}
                    </span>
                    <span className="font-semibold text-[#0B1220] dark:text-white">
                      {activeResult.crisisAgent.anomalyDetected ? 'Triggered' : 'Nominal'}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Identified Root Cause
                  </p>
                  <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200">
                    {activeResult.crisisAgent.rootCause}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Immediate Mitigation Steps
                  </p>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                    {activeResult.crisisAgent.immediateSteps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-lg border border-slate-200 bg-[#FAFBFD] p-4 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Draft Executive Holding Statement
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#0B1220] dark:text-slate-100">
                    {activeResult.crisisAgent.draftHoldingStatement}
                  </p>
                </div>
              </div>
            )}

            {activeOutputTab === 'competitor' && activeResult.competitorAgent && (
              <div className="mt-6 space-y-5">
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {activeResult.competitorAgent.positioningSummary}
                </p>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Observed Brand Strengths
                    </p>
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                      {activeResult.competitorAgent.strengths.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400">
                      White-Space Opportunities
                    </p>
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                      {activeResult.competitorAgent.whiteSpaceOpportunities.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeOutputTab === 'geo' && activeResult.geoAgent && (
              <div className="mt-6 space-y-5">
                <div className="flex items-baseline gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                  <p className="font-mono text-3xl font-semibold text-[#1D4ED8] tabular-nums dark:text-blue-400">
                    {activeResult.geoAgent.aiCitationReadiness}/100
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    AI Answer Engine Citation Readiness Score
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {activeResult.geoAgent.entityClarityNotes}
                </p>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      High-Intent AI Answer Prompts to Target
                    </p>
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                      {activeResult.geoAgent.recommendedQueries.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Schema.org &amp; Entity Clarity Actions
                    </p>
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                      {activeResult.geoAgent.schemaRecommendations.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {history.length > 1 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Recent Saved Agent Runs
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveResult(item);
                  setActiveOutputTab(
                    item.selectedAgents.includes('strategy') ? 'strategy' : item.selectedAgents[0]
                  );
                }}
                className={cn(
                  'rounded-lg border px-3 py-2 text-left text-xs transition-colors',
                  activeResult?.id === item.id
                    ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.05] text-[#0B1220] dark:border-blue-500 dark:bg-blue-500/10 dark:text-white'
                    : 'border-slate-200 bg-[#FAFBFD] text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                )}
              >
                <span className="font-semibold">{item.brandName}</span>
                <span className="mx-1.5 text-slate-300 dark:text-slate-700">·</span>
                <span className="font-mono">{item.postCount} posts</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
