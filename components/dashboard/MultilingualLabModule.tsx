'use client';

import { useState } from 'react';
import { Languages, Loader2 } from 'lucide-react';
import { MULTILINGUAL_PRESETS } from '@/lib/phase2-data';
import { cn, formatSignedScore } from '@/lib/utils';

interface MultilingualResult {
  detectedLanguage: string;
  dialectOrRegister: string;
  literalTranslation: string;
  culturalIntent: string;
  sentiment: string;
  score: number;
  emotion: string;
  slangDecoded: Array<{ term: string; meaning: string }>;
  brandRiskNote: string;
}

export default function MultilingualLabModule() {
  const [activePresetId, setActivePresetId] = useState(MULTILINGUAL_PRESETS[0].id);
  const [brandName, setBrandName] = useState(MULTILINGUAL_PRESETS[0].brand);
  const [languageHint, setLanguageHint] = useState(MULTILINGUAL_PRESETS[0].languageHint);
  const [text, setText] = useState(MULTILINGUAL_PRESETS[0].text);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<MultilingualResult | null>(null);

  function selectPreset(id: string) {
    const preset = MULTILINGUAL_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setActivePresetId(preset.id);
    setBrandName(preset.brand);
    setLanguageHint(preset.languageHint);
    setText(preset.text);
    setError('');
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/agents/multilingual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, brandName, languageHint }),
      });
      const data = await res.json();
      if (!res.ok || data.status === 'error') {
        throw new Error(data.error || 'Multilingual analysis failed.');
      }
      setResult(data.result as MultilingualResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze post.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-slate-100">
            Multilingual &amp; Regional Slang Sentiment Lab
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Decodes code-switching, regional dialects, and internet irony across Roman Urdu,
            Arabic, English slang, Spanish, French, and German
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {MULTILINGUAL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectPreset(preset.id)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                activePresetId === preset.id
                  ? 'bg-[#0B1220] text-white dark:bg-blue-600'
                  : 'border border-slate-200 bg-[#FAFBFD] text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ml-brand"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Brand / Subject
              </label>
              <input
                id="ml-brand"
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="ml-hint"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Language / Dialect Hint
              </label>
              <input
                id="ml-hint"
                type="text"
                value={languageHint}
                onChange={(e) => setLanguageHint(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ml-text"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Social Post (any language, script, or code-switched dialect)
            </label>
            <textarea
              id="ml-text"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm leading-relaxed text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Decoding Cultural Context...
              </>
            ) : (
              <>
                <Languages className="h-3.5 w-3.5" />
                Decode Language &amp; Sentiment
              </>
            )}
          </button>
        </form>
      </div>

      {/* Cultural NLP Forensics Output */}
      {result && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-2 gap-4 border-b border-slate-200 pb-5 sm:grid-cols-4 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Detected Language</p>
              <p className="mt-1 font-display text-base font-semibold text-[#0B1220] dark:text-slate-100">
                {result.detectedLanguage}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {result.dialectOrRegister}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Contextual Score</p>
              <p
                className={cn(
                  'mt-1 font-mono text-2xl font-semibold tabular-nums',
                  result.score > 15
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : result.score < -15
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-amber-700 dark:text-amber-400'
                )}
              >
                {formatSignedScore(result.score)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Sentiment Polarity</p>
              <p className="mt-1 font-display text-lg font-semibold text-[#0B1220] dark:text-slate-100">
                {result.sentiment}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Primary Emotion</p>
              <p className="mt-1 font-display text-lg font-semibold text-[#1D4ED8] dark:text-blue-400">
                {result.emotion}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-[#FAFBFD] p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Literal Translation
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {result.literalTranslation}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-[#FAFBFD] p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400">
                True Cultural &amp; Contextual Intent
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#0B1220] dark:text-slate-100">
                {result.culturalIntent}
              </p>
            </div>
          </div>

          {result.slangDecoded?.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Decoded Slang, Idioms &amp; Code-Switching Glossary
              </p>
              <div className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {result.slangDecoded.map((entry, idx) => (
                  <div key={idx} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-2.5 text-xs">
                    <span className="font-mono font-semibold text-[#0B1220] dark:text-slate-100">
                      {entry.term}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">{entry.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
            <strong className="text-[#0B1220] dark:text-slate-100">Brand Nuance Note: </strong>
            {result.brandRiskNote}
          </div>
        </div>
      )}
    </div>
  );
}
