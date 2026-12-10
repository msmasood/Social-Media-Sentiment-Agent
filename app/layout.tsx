import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { LANDING_FAQS } from '@/lib/demo-data';
import { ThemeProvider } from '@/components/providers/ThemeProvider';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-bricolage',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const appUrl = process.env.APP_URL || 'https://visiontact.com';

export const metadata: Metadata = {
  title: 'PulseTact — Multi-Agent Social Sentiment & Trend Intelligence',
  description:
    'Deploy six coordinated AI agents for aspect-level social sentiment, trend velocity forecasting, crisis playbooks, and GEO visibility. Conceived by Saqib Masood, built by VisionTact.',
  keywords: [
    'Social Media Sentiment Analysis',
    'Multi-Agent AI',
    'Trend Forecasting Platform',
    'Crisis Radar AI',
    'Generative Engine Optimization',
    'GEO Visibility Tracking',
    'PulseTact',
    'VisionTact',
    'Saqib Masood',
    'Enterprise AI Intelligence',
  ],
  authors: [{ name: 'Saqib Masood', url: 'https://saqibmasood.com' }],
  creator: 'Saqib Masood',
  publisher: 'VisionTact',
  alternates: {
    canonical: appUrl,
  },
  openGraph: {
    type: 'website',
    url: appUrl,
    siteName: 'PulseTact by VisionTact',
    title: 'PulseTact — Multi-Agent Social Sentiment & Trend Intelligence',
    description:
      'Six specialist AI agents working in parallel for aspect sentiment forensics, early trend velocity, crisis triage, and AI search GEO visibility.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PulseTact — Multi-Agent Social Sentiment & Trend Intelligence',
    description:
      'Enterprise multi-agent social sentiment, viral trend radar, crisis response drafting, and GEO visibility platform by VisionTact & Saqib Masood.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

const structuredDataGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      '@id': `${appUrl}/#software`,
      name: 'PulseTact',
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'Social Media Sentiment & Trend Intelligence',
      operatingSystem: 'Web',
      url: appUrl,
      description:
        'Multi-agent social media sentiment analysis, trend velocity forecasting, crisis anomaly detection, competitor benchmarking, and GEO visibility platform.',
      creator: {
        '@id': 'https://saqibmasood.com/#person',
      },
      publisher: {
        '@id': 'https://visiontact.com/#organization',
      },
      copyrightHolder: {
        '@id': 'https://visiontact.com/#organization',
      },
      copyrightYear: 2026,
      featureList: [
        'Aspect-level Sentiment & 8-Emotion Forensics Agent',
        'Trend Velocity & Viral Lifecycle Forecasting Agent',
        'Real-Time Crisis Radar & Response Playbook Agent',
        'Competitive Share-of-Voice & White-Space Agent',
        'Generative Engine Optimization (GEO) & AI Answer Visibility Agent',
        'Executive Synthesis & Prioritized Action Agent',
      ],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        description: 'Interactive multi-agent enterprise workspace demo',
      },
    },
    {
      '@type': 'Person',
      '@id': 'https://saqibmasood.com/#person',
      name: 'Saqib Masood',
      url: 'https://saqibmasood.com',
      sameAs: ['https://saqibmasood.com'],
      jobTitle: 'Founder & AI Product Builder',
      description:
        'Founder, writer, and enterprise AI product builder focused on operational intelligence platforms, multi-agent systems, voice agents, and bridging AI prototypes to production deployment.',
      knowsAbout: [
        'Enterprise AI Systems',
        'Multi-Agent Social Sentiment Intelligence',
        'Operational Intelligence Platforms',
        'Generative Engine Optimization (GEO)',
        'AI Voice Agents',
      ],
      affiliation: {
        '@id': 'https://visiontact.com/#organization',
      },
    },
    {
      '@type': 'Organization',
      '@id': 'https://visiontact.com/#organization',
      name: 'VisionTact',
      url: 'https://visiontact.com',
      sameAs: ['https://visiontact.com'],
      description:
        'AI product studio, model lab, and enterprise AI training practice building connected production AI systems including VoiceTact, OpsStak, and PulseTact.',
      founder: {
        '@id': 'https://saqibmasood.com/#person',
      },
    },
    {
      '@type': 'FAQPage',
      '@id': `${appUrl}/#faq`,
      mainEntity: LANDING_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#FAFBFD] text-[#0B1220] antialiased selection:bg-[#1D4ED8]/15 selection:text-[#1D4ED8] dark:bg-[#090D16] dark:text-slate-100">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredDataGraph) }}
        />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
