'use client';

import { useState } from 'react';
import { Download, Loader2, Printer, Sparkles } from 'lucide-react';
import {
  ASPECT_SENTIMENTS,
  COMPETITOR_BENCHMARKS,
  CRISIS_ALERTS,
  GEO_VISIBILITY_METRICS,
  TREND_CLUSTERS,
} from '@/lib/demo-data';
import { formatSignedScore } from '@/lib/utils';

interface ExecutiveBrief {
  executiveHeadline: string;
  openingNarrative: string;
  keyRisks: string[];
  strategicRecommendations: string[];
  closingOutlook: string;
}

const SECTION_OPTIONS = [
  { id: 'kpis', label: 'Executive KPI Summary' },
  { id: 'aspects', label: 'Aspect Sentiment Drivers' },
  { id: 'trends', label: 'Top Emerging Trends' },
  { id: 'crisis', label: 'Active Crisis & Anomaly Alerts' },
  { id: 'competitors', label: 'Competitor SOV Snapshot' },
  { id: 'geo', label: 'GEO & AI Answer Visibility' },
];

export default function ExecutiveReportStudio({ workspaceName }: { workspaceName: string }) {
  const [reportTitle, setReportTitle] = useState(
    'Q4 Multi-Agent Social Sentiment & GEO Intelligence Brief'
  );
  const [audience, setAudience] = useState('Board of Directors & C-Suite');
  const [includedSections, setIncludedSections] = useState<string[]>([
    'kpis',
    'aspects',
    'trends',
    'crisis',
    'competitors',
    'geo',
  ]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [brief, setBrief] = useState<ExecutiveBrief>({
    executiveHeadline:
      'Net Sentiment rose to +62 (+31 pts over 30 days) as Multi-Agent & GEO narratives accelerate +312%.',
    openingNarrative:
      'Across 58,700 analyzed mentions over the trailing quarter, brand perception strengthened sharply behind aspect-level sentiment accuracy (+78) and enterprise production readiness (+71). Two operational watch items—Agency webhook burst quotas and self-serve SAML SSO onboarding—represent the primary controllable drag on enterprise advocacy.',
    keyRisks: [
      'Critical agency burst ingestion throttling chatter spiked 4.8x on X and Reddit (-34 pt drop).',
      'Prospects comparing Brandwatch and Meltwater request self-serve Okta/Azure AD SAML templates.',
    ],
    strategicRecommendations: [
      'Deploy automatic 3x burst buffer for Agency workspaces and publish queue transparency status.',
      'Publish GEO benchmark whitepaper on visiontact.com and saqibmasood.com to capture the remaining uncited AI search prompt.',
      'Activate Priority Partner co-briefings with top LinkedIn and YouTube AI engineering voices.',
    ],
    closingOutlook:
      'Resolving agency burst quotas and publishing self-serve SSO documentation is projected to lift overall Net Sentiment above +70 while widening our +24 pt sentiment lead over legacy listening suites.',
  });

  function toggleSection(id: string) {
    setIncludedSections((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSynthesizeBrief() {
    setGenerating(true);
    setError('');
    try {
      const res = await fetch('/api/agents/report-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportTitle,
          audience,
          workspaceName,
          sections: includedSections,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.status === 'error') {
        throw new Error(data.error || 'Failed to synthesize executive briefing.');
      }
      setBrief(data.brief as ExecutiveBrief);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate report narrative.');
    } finally {
      setGenerating(false);
    }
  }

  function handleExportMarkdown() {
    const lines = [
      `# ${reportTitle}`,
      `Workspace: ${workspaceName} | Audience: ${audience} | Generated: ${new Date().toLocaleDateString()}`,
      `Prepared by PulseTact (VisionTact — visiontact.com | Concept by Saqib Masood — saqibmasood.com)`,
      '',
      `## Executive Headline`,
      brief.executiveHeadline,
      '',
      `## Narrative Synthesis`,
      brief.openingNarrative,
      '',
      `## Key Risks`,
      ...brief.keyRisks.map((r) => `- ${r}`),
      '',
      `## Strategic Recommendations`,
      ...brief.strategicRecommendations.map((r, i) => `${i + 1}. ${r}`),
      '',
      `## Outlook`,
      brief.closingOutlook,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left Configuration Panel (Hidden in print) */}
      <div className="no-print space-y-5 rounded-xl border border-slate-200 bg-white p-6 xl:col-span-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-slate-100">
            Executive Briefing Composer
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Customize sections, synthesize narrative with Gemini, and export for leadership
          </p>
        </div>

        <div className="space-y-3.5">
          <div>
            <label
              htmlFor="rep-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Report Title
            </label>
            <input
              id="rep-title"
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="rep-audience"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Target Audience
            </label>
            <select
              id="rep-audience"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="Board of Directors & C-Suite">Board of Directors &amp; C-Suite</option>
              <option value="CMO & Growth Leadership">CMO &amp; Growth Leadership</option>
              <option value="PR & Crisis Communications">PR &amp; Crisis Communications</option>
              <option value="Product & Engineering Leaders">Product &amp; Engineering Leaders</option>
            </select>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Included Intelligence Sections
          </p>
          <div className="mt-2.5 space-y-2">
            {SECTION_OPTIONS.map((sec) => (
              <label key={sec.id} className="flex cursor-pointer items-center gap-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={includedSections.includes(sec.id)}
                  onChange={() => toggleSection(sec.id)}
                  className="h-3.5 w-3.5 accent-[#1D4ED8]"
                />
                <span className="text-slate-700 dark:text-slate-300">{sec.label}</span>
              </label>
            ))}
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </p>
        )}

        <div className="space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={handleSynthesizeBrief}
            disabled={generating}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Synthesizing Narrative...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Regenerate AI Narrative
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-[#FAFBFD] px-3 py-2 text-xs font-medium text-[#0B1220] hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <Download className="h-3.5 w-3.5" />
              Markdown
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B1220] px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-[#0B1220]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
          </div>
        </div>
      </div>

      {/* Right Live Editorial Dossier Preview */}
      <article className="rounded-xl border border-slate-200 bg-white p-7 xl:col-span-8 lg:p-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400">
              PulseTact Executive Dossier · {workspaceName}
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0B1220] dark:text-white">
              {reportTitle}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Audience: {audience} · Prepared {new Date().toLocaleDateString()}
            </p>
          </div>
          <p className="font-mono text-xs text-slate-400">VisionTact Intelligence Studio</p>
        </div>

        {/* Executive Narrative */}
        <section className="mt-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-slate-100">
            {brief.executiveHeadline}
          </h2>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {brief.openingNarrative}
          </p>
        </section>

        {/* KPI Strip */}
        {includedSections.includes('kpis') && (
          <section className="mt-6 grid grid-cols-2 gap-4 border-y border-slate-200 py-5 sm:grid-cols-4 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Net Sentiment</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                +62
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Mentions (90D)</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B1220] dark:text-white tabular-nums">
                58.7K
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Top Trend Velocity</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#1D4ED8] dark:text-blue-400 tabular-nums">
                +312%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">GEO Citation Rate</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B1220] dark:text-white tabular-nums">
                83.3%
              </p>
            </div>
          </section>
        )}

        {/* Risks & Recommendations */}
        <section className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold text-red-700 dark:text-red-400">
              Priority Reputation Risks
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {brief.keyRisks.map((risk, idx) => (
                <li key={idx}>{risk}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400">
              Recommended Actions
            </h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {brief.strategicRecommendations.map((rec, idx) => (
                <li key={idx}>{rec}</li>
              ))}
            </ol>
          </div>
        </section>

        {/* Conditional Structured Tables */}
        {includedSections.includes('aspects') && (
          <section className="mt-7 border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-slate-100">
              Aspect Sentiment Breakdown
            </h3>
            <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              {ASPECT_SENTIMENTS.slice(0, 6).map((item) => (
                <div
                  key={item.aspect}
                  className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                >
                  <p className="font-semibold text-[#0B1220] dark:text-slate-100">{item.aspect}</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#1D4ED8] dark:text-blue-400 tabular-nums">
                    {formatSignedScore(item.score)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {includedSections.includes('trends') && (
          <section className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-slate-100">
              Top Emerging &amp; Accelerating Narratives
            </h3>
            <div className="mt-2 divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {TREND_CLUSTERS.slice(0, 3).map((tr) => (
                <div key={tr.id} className="flex items-baseline justify-between gap-4 py-2">
                  <span className="font-medium text-[#0B1220] dark:text-slate-200">{tr.topic}</span>
                  <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                    +{tr.velocityPct}% · {tr.lifecycle}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {includedSections.includes('crisis') && (
          <section className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
            <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-slate-100">
              Active Crisis Watch Items
            </h3>
            <div className="mt-2 space-y-2 text-xs">
              {CRISIS_ALERTS.slice(0, 2).map((alert) => (
                <p key={alert.id} className="text-slate-700 dark:text-slate-300">
                  <strong className="text-[#0B1220] dark:text-slate-100">
                    [{alert.severity}] {alert.title}:
                  </strong>{' '}
                  {alert.recommendedAction}
                </p>
              ))}
            </div>
          </section>
        )}

        {(includedSections.includes('competitors') || includedSections.includes('geo')) && (
          <section className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 md:grid-cols-2 dark:border-slate-800">
            {includedSections.includes('competitors') && (
              <div>
                <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-slate-100">
                  Competitive Position
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {COMPETITOR_BENCHMARKS[0].name} leads with{' '}
                  <strong className="font-mono">
                    {COMPETITOR_BENCHMARKS[0].shareOfVoice}% SOV
                  </strong>{' '}
                  and <strong className="font-mono">+{COMPETITOR_BENCHMARKS[0].netSentiment}</strong>{' '}
                  Net Sentiment vs. Brandwatch (+38) and Sprout Social (+44).
                </p>
              </div>
            )}
            {includedSections.includes('geo') && (
              <div>
                <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-slate-100">
                  GEO &amp; AI Answer Authority
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {GEO_VISIBILITY_METRICS.filter((g) => g.cited).length} of{' '}
                  {GEO_VISIBILITY_METRICS.length} tracked AI search queries actively cite{' '}
                  <span className="font-mono">visiontact.com</span> and{' '}
                  <span className="font-mono">saqibmasood.com</span>.
                </p>
              </div>
            )}
          </section>
        )}

        <footer className="mt-8 border-t border-slate-200 pt-4 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p className="font-medium text-slate-700 dark:text-slate-300">Outlook: {brief.closingOutlook}</p>
          <p className="mt-2">
            © 2026 VisionTact (visiontact.com) · Concept owned by Saqib Masood (saqibmasood.com)
          </p>
        </footer>
      </article>
    </div>
  );
}
