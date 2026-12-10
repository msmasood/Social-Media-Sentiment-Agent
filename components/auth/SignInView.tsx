'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Copy, Eye, EyeOff } from 'lucide-react';
import crisisRadarImg from '@/src/assets/images/crisis_radar_editorial_1796939579060.jpg';
import { DEMO_ACCOUNTS } from '@/lib/demo-data';
import { ThemeToggleButton } from '@/components/providers/ThemeProvider';

const DEMO_CREDENTIAL = DEMO_ACCOUNTS[0];

export default function SignInView() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_CREDENTIAL.email);
  const [password, setPassword] = useState(DEMO_CREDENTIAL.password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function completeSignIn() {
    setSubmitting(true);
    try {
      localStorage.setItem(
        'pulsetact_session',
        JSON.stringify({
          id: DEMO_CREDENTIAL.id,
          name: DEMO_CREDENTIAL.name,
          role: DEMO_CREDENTIAL.role,
          organization: DEMO_CREDENTIAL.organization,
          email: DEMO_CREDENTIAL.email,
          initials: DEMO_CREDENTIAL.initials,
          signedInAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage quota issues
    }
    router.push('/dashboard');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();
    if (
      normalizedEmail !== DEMO_CREDENTIAL.email.toLowerCase() ||
      password !== DEMO_CREDENTIAL.password
    ) {
      setError(
        `Invalid credentials. Use ${DEMO_CREDENTIAL.email} and ${DEMO_CREDENTIAL.password} to sign in.`
      );
      return;
    }

    completeSignIn();
  }

  function handleCopyCredentials() {
    const text = `Email: ${DEMO_CREDENTIAL.email}\nPassword: ${DEMO_CREDENTIAL.password}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleFillDemo() {
    setEmail(DEMO_CREDENTIAL.email);
    setPassword(DEMO_CREDENTIAL.password);
    setError('');
  }

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#FAFBFD] text-[#0B1220] lg:grid-cols-12 dark:bg-[#090D16] dark:text-slate-100">
      {/* Left Architectural Editorial Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0B1220] p-10 text-white lg:col-span-5 lg:flex">
        <Image
          src={crisisRadarImg}
          alt="Executive intelligence studio at twilight"
          fill
          priority
          sizes="42vw"
          referrerPolicy="no-referrer"
          className="object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/95 via-[#0B1220]/60 to-[#0B1220]/45"
        />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to PulseTact
          </Link>
          <p className="mt-8 font-display text-2xl font-bold tracking-tight text-white">
            PulseTact
          </p>
        </div>

        <div className="relative z-10 max-w-md">
          <h1
            className="font-display text-3xl font-bold leading-tight tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Enter the multi-agent social sentiment and trend command room.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Explore live six-agent orchestration, multimodal visual forensics, multilingual slang
            decoding, live stream alert rules, influencer mapping, and executive report publishing.
          </p>
          <div className="mt-8 border-t border-white/15 pt-5 text-xs text-slate-400">
            © 2026 VisionTact · Concept by Saqib Masood
          </div>
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:col-span-7 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link
              href="/"
              className="font-display text-xl font-bold text-[#0B1220] lg:invisible dark:text-white"
            >
              PulseTact
            </Link>
            <ThemeToggleButton />
          </div>

          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl dark:text-white">
            Sign in to workspace
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Sign in with the demo account below to access all 13 PulseTact intelligence modules.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="signin-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Email
              </label>
              <input
                id="signin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] outline-none transition-colors focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                placeholder="demo@pulsetact.com"
              />
            </div>

            <div>
              <label
                htmlFor="signin-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-[#0B1220] outline-none transition-colors focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-[#0B1220] dark:text-slate-400 dark:hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
            >
              {submitting ? 'Opening Workspace...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Single Simple Demo Access Box */}
          <div className="mt-7 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[#0B1220] dark:text-white">
                Demo Account
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="text-xs font-medium text-[#1D4ED8] hover:underline dark:text-blue-400 whitespace-nowrap"
                >
                  Auto-fill
                </button>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={handleCopyCredentials}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0B1220] dark:text-slate-300 dark:hover:text-white whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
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
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 text-xs sm:grid-cols-2 dark:border-slate-800">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Email</span>
                <p className="mt-0.5 font-mono font-medium text-[#0B1220] dark:text-slate-100">
                  {DEMO_CREDENTIAL.email}
                </p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Password</span>
                <p className="mt-0.5 font-mono font-medium text-[#0B1220] dark:text-slate-100">
                  {DEMO_CREDENTIAL.password}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
