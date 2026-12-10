import type { Metadata } from 'next';
import DashboardShell from '@/components/dashboard/DashboardShell';

export const metadata: Metadata = {
  title: 'Workspace — PulseTact Multi-Agent Social Intelligence',
  description:
    'Interactive multi-agent workspace for real-time social media sentiment forensics, trend velocity forecasting, crisis playbooks, competitor SOV, and GEO visibility.',
};

export default function DashboardPage() {
  return <DashboardShell />;
}
