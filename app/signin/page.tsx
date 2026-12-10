import type { Metadata } from 'next';
import SignInView from '@/components/auth/SignInView';

export const metadata: Metadata = {
  title: 'Sign In — PulseTact Multi-Agent Intelligence',
  description:
    'Sign in to the PulseTact Multi-Agent Social Media Sentiment & Trend Analysis workspace using pre-configured VisionTact demo credentials.',
};

export default function SignInPage() {
  return <SignInView />;
}
