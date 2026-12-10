'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Eye, Loader2, Upload } from 'lucide-react';
import heroCommandImg from '@/src/assets/images/hero_command_editorial_1796939578670.jpg';
import agentOrchestrationImg from '@/src/assets/images/agent_orchestration_visual_1796939579762.jpg';
import trendSignalsImg from '@/src/assets/images/trend_signals_editorial_1796939580412.jpg';
import { cn, formatSignedScore } from '@/lib/utils';

interface VisualAnalysisResult {
  visualSentiment: string;
  score: number;
  brandVisibility: string;
  detectedElements: string[];
  emotionalTone: string;
  memeOrIronySubtext: string;
  brandSafetyRisk: string;
  executiveTakeaway: string;
}

const SAMPLE_CREATIVES = [
  {
    id: 'exec-launch',
    label: 'Executive Briefing Post',
    brandName: 'PulseTact by VisionTact',
    caption:
      'Live look inside our Q4 enterprise command studio—six AI agents replacing 14 hours of manual social listening decks.',
    image: heroCommandImg,
  },
  {
    id: 'arch-product',
    label: 'Hardware & Studio Visual',
    brandName: 'VisionTact Model Lab',
    caption:
      'Modular intelligence systems engineered for enterprise reliability instead of fragile demo wrappers.',
    image: agentOrchestrationImg,
  },
  {
    id: 'signal-campaign',
    label: 'Brand Narrative Campaign',
    brandName: 'PulseTact',
    caption: 'Separating genuine customer signals from viral noise before the narrative breaks.',
    image: trendSignalsImg,
  },
];

export default function VisualAnalyzerModule() {
  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_CREATIVES[0].id);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMime, setUploadedMime] = useState<string>('image/jpeg');
  const [brandName, setBrandName] = useState(SAMPLE_CREATIVES[0].brandName);
  const [caption, setCaption] = useState(SAMPLE_CREATIVES[0].caption);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<VisualAnalysisResult | null>(null);

  const activeSample =
    SAMPLE_CREATIVES.find((item) => item.id === selectedSampleId) ?? SAMPLE_CREATIVES[0];

  function handleSelectSample(id: string) {
    const sample = SAMPLE_CREATIVES.find((item) => item.id === id);
    if (!sample) return;
    setSelectedSampleId(id);
    setUploadedPreview(null);
    setUploadedBase64(null);
    setBrandName(sample.brandName);
    setCaption(sample.caption);
    setError('');
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid PNG, JPG, or WebP image.');
      return;
    }
    setError('');
    setUploadedMime(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setUploadedPreview(dataUrl);
      const commaIdx = dataUrl.indexOf(',');
      setUploadedBase64(commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl);
    };
    reader.readAsDataURL(file);
  }

  async function resolveCurrentImageBase64(): Promise<{ data: string; mimeType: string }> {
    if (uploadedBase64) {
      return { data: uploadedBase64, mimeType: uploadedMime };
    }

    const res = await fetch(activeSample.image.src);
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to encode sample image.'));
      reader.readAsDataURL(blob);
    });
    const commaIdx = dataUrl.indexOf(',');
    return {
      data: commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl,
      mimeType: blob.type || 'image/jpeg',
    };
  }

  async function handleAnalyzeVisual() {
    setAnalyzing(true);
    setError('');
    try {
      const { data: imageBase64, mimeType } = await resolveCurrentImageBase64();
      const res = await fetch('/api/agents/visual-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          caption,
          brandName,
        }),
      });
      const payload = await res.json();
      if (!res.ok || payload.status === 'error') {
        throw new Error(payload.error || 'Visual post analysis failed.');
      }
      setResult(payload.analysis as VisualAnalysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete visual analysis.');
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left Image Upload & Sample Selector */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-slate-100">
              Visual &amp; Multimodal Post Analyzer
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Inspect social images, campaign creatives, or screenshots for visual sentiment &amp;
              brand safety
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-[#FAFBFD] px-3 py-1.5 text-xs font-semibold text-[#0B1220] hover:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 whitespace-nowrap">
            <Upload className="h-3.5 w-3.5" />
            Upload Image
            <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
          </label>
        </div>

        {/* Sample Creative Presets */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {SAMPLE_CREATIVES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSample(item.id)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                !uploadedPreview && selectedSampleId === item.id
                  ? 'bg-[#0B1220] text-white dark:bg-blue-600'
                  : 'border border-slate-200 bg-[#FAFBFD] text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Active Image Viewport */}
        <div className="relative mt-4 aspect-[16/9] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
          {uploadedPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={uploadedPreview}
              alt="Uploaded social media visual asset"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain"
            />
          ) : (
            <Image
              src={activeSample.image}
              alt={activeSample.label}
              fill
              sizes="(max-width: 1280px) 100vw, 48vw"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
          )}
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="visual-brand"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Brand Being Monitored
            </label>
            <input
              id="visual-brand"
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="visual-caption"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Post Caption / Context (optional)
            </label>
            <textarea
              id="visual-caption"
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
            type="button"
            onClick={handleAnalyzeVisual}
            disabled={analyzing}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Running Multimodal Vision Agent...
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Analyze Visual Asset
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Multimodal Forensics Dossier */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
          <h3 className="font-display text-base font-semibold text-[#0B1220] dark:text-slate-100">
            Multimodal Vision Dossier
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Logo/context visibility, visual mood, caption-vs-image irony, and brand safety triage
          </p>
        </div>

        {analyzing ? (
          <div className="mt-6 space-y-4">
            <div className="h-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            <div className="h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            <div className="h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          </div>
        ) : !result ? (
          <div className="py-16 text-center">
            <p className="font-display text-sm font-semibold text-[#0B1220] dark:text-slate-100">
              Select a sample visual or upload your own post image
            </p>
            <p className="mx-auto mt-1.5 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Click Analyze Visual Asset to dispatch Gemini multimodal vision analysis on the active
              image and caption.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-3 gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Visual Sentiment</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#1D4ED8] dark:text-blue-400 tabular-nums">
                  {formatSignedScore(result.score)} · {result.visualSentiment}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Brand Visibility</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#0B1220] dark:text-slate-100">
                  {result.brandVisibility}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Brand Safety Risk</p>
                <p
                  className={cn(
                    'mt-1 font-display text-lg font-semibold',
                    result.brandSafetyRisk === 'High' || result.brandSafetyRisk === 'Elevated'
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  )}
                >
                  {result.brandSafetyRisk}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Detected Visual Elements &amp; Context
              </p>
              <p className="mt-1.5 text-sm text-[#0B1220] dark:text-slate-200">
                {result.detectedElements.join(' · ')}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-[#FAFBFD] p-4 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Emotional Tone
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#0B1220] dark:text-slate-200">
                  {result.emotionalTone}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-[#FAFBFD] p-4 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Meme / Caption Irony Subtext
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#0B1220] dark:text-slate-200">
                  {result.memeOrIronySubtext}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Executive Communications Takeaway
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#0B1220] dark:text-slate-100">
                {result.executiveTakeaway}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
