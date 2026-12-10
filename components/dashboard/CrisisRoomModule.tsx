'use client';

import { useState } from 'react';
import { Check, Copy, FileText, Loader2 } from 'lucide-react';
import { CRISIS_ALERTS } from '@/lib/demo-data';
import type { CrisisAlert, CrisisStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CrisisDraftResponse {
  executiveStatement: string;
  socialPostDraft: string;
  supportMacro: string;
  internalChecklist: string[];
}

export default function CrisisRoomModule() {
  const [alerts, setAlerts] = useState<CrisisAlert[]>(CRISIS_ALERTS);
  const [selectedId, setSelectedId] = useState<string>(CRISIS_ALERTS[0].id);
  const [statusFilter, setStatusFilter] = useState<'All' | CrisisStatus>('All');
  const [drafting, setDrafting] = useState(false);
  const [draftError, setDraftError] = useState('');
  const [draftsByAlert, setDraftsByAlert] = useState<Record<string, CrisisDraftResponse>>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const visibleAlerts =
    statusFilter === 'All' ? alerts : alerts.filter((item) => item.status === statusFilter);
  const activeAlert =
    alerts.find((a) => a.id === selectedId) ?? visibleAlerts[0] ?? alerts[0];
  const activeDraft = activeAlert ? draftsByAlert[activeAlert.id] : undefined;

  function updateStatus(alertId: string, nextStatus: CrisisStatus) {
    setAlerts((prev) =>
      prev.map((item) => (item.id === alertId ? { ...item, status: nextStatus } : item))
    );
  }

  async function handleGeneratePlaybook() {
    if (!activeAlert) return;
    setDrafting(true);
    setDraftError('');

    try {
      const res = await fetch('/api/agents/crisis-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activeAlert.title,
          severity: activeAlert.severity,
          rootCause: activeAlert.rootCause,
          sampleQuote: activeAlert.sampleQuote,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.status === 'error') {
        throw new Error(data.error || 'Failed to draft crisis response playbook.');
      }

      setDraftsByAlert((prev) => ({
        ...prev,
        [activeAlert.id]: data.draft as CrisisDraftResponse,
      }));
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : 'Unable to generate playbook.');
    } finally {
      setDrafting(false);
    }
  }

  function copyText(key: string, text: string) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1600);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
          {(['All', 'Investigating', 'Mitigating', 'Resolved'] as const).map((status) => (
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

        <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {alerts.filter((a) => a.status !== 'Resolved').length} open anomaly alerts
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white xl:col-span-5 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {visibleAlerts.map((alert) => {
            const isSelected = activeAlert?.id === alert.id;
            return (
              <button
                key={alert.id}
                type="button"
                onClick={() => {
                  setSelectedId(alert.id);
                  setDraftError('');
                }}
                className={cn(
                  'block w-full p-5 text-left transition-colors',
                  isSelected
                    ? 'bg-[#1D4ED8]/[0.05] dark:bg-blue-500/10'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                )}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={cn(
                      'font-semibold',
                      alert.severity === 'Critical'
                        ? 'text-red-700 dark:text-red-400'
                        : alert.severity === 'Elevated'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-600 dark:text-slate-400'
                    )}
                  >
                    {alert.severity} · {alert.status}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {alert.detectedAt}
                  </span>
                </div>
                <p className="mt-1.5 font-display text-sm font-semibold text-[#0B1220] dark:text-white">
                  {alert.title}
                </p>
                <p className="mt-1.5 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                  Drop: {alert.sentimentDrop} pts · Velocity: {alert.velocityMultiplier}x ·{' '}
                  {alert.affectedChannels.join(', ')}
                </p>
              </button>
            );
          })}
        </div>

        {activeAlert && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Severity:{' '}
                  <strong className="text-[#0B1220] dark:text-white">{activeAlert.severity}</strong>{' '}
                  · Detected {activeAlert.detectedAt} · {activeAlert.affectedChannels.join(' / ')}
                </p>
                <h2 className="mt-1.5 font-display text-xl font-bold text-[#0B1220] dark:text-white">
                  {activeAlert.title}
                </h2>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-[#F3F5F9] p-1 dark:bg-slate-800">
                {(['Investigating', 'Mitigating', 'Resolved'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateStatus(activeAlert.id, st)}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                      activeAlert.status === st
                        ? 'bg-[#0B1220] text-white dark:bg-blue-600'
                        : 'text-slate-600 hover:text-[#0B1220] dark:text-slate-300 dark:hover:text-white'
                    )}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Clustered Root Cause
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {activeAlert.rootCause}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-[#FAFBFD] p-4 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Representative Public Signal
                </p>
                <p className="mt-1.5 text-sm italic text-slate-700 dark:text-slate-300">
                  {activeAlert.sampleQuote}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Recommended Immediate Mitigation
                </p>
                <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200">
                  {activeAlert.recommendedAction}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-white">
                      AI Crisis Response Playbook Generator
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Generate executive statement, public social post, and support macro via the
                      Crisis Agent
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGeneratePlaybook}
                    disabled={drafting}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 whitespace-nowrap"
                  >
                    {drafting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Drafting Playbook...
                      </>
                    ) : (
                      <>
                        <FileText className="h-3.5 w-3.5" />
                        {activeDraft ? 'Regenerate Playbook' : 'Draft PR & Social Response'}
                      </>
                    )}
                  </button>
                </div>

                {draftError && (
                  <p
                    role="alert"
                    className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                  >
                    {draftError}
                  </p>
                )}

                {activeDraft && (
                  <div className="mt-5 space-y-4">
                    {[
                      {
                        key: 'exec',
                        label: 'Executive Holding Statement',
                        value: activeDraft.executiveStatement,
                      },
                      {
                        key: 'social',
                        label: 'Public X / LinkedIn Update',
                        value: activeDraft.socialPostDraft,
                      },
                      {
                        key: 'macro',
                        label: 'Customer Support Macro',
                        value: activeDraft.supportMacro,
                      },
                    ].map((block) => (
                      <div
                        key={block.key}
                        className="rounded-lg border border-slate-200 bg-[#FAFBFD] p-4 dark:border-slate-800 dark:bg-slate-950"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                            {block.label}
                          </p>
                          <button
                            type="button"
                            onClick={() => copyText(block.key, block.value)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline dark:text-blue-400"
                          >
                            {copiedField === block.key ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#0B1220] dark:text-slate-100">
                          {block.value}
                        </p>
                      </div>
                    ))}

                    {activeDraft.internalChecklist?.length > 0 && (
                      <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                          Internal Escalation Checklist
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700 dark:text-slate-300">
                          {activeDraft.internalChecklist.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
