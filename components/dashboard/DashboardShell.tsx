'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Bot,
  Eye,
  FileBarChart,
  Globe,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Play,
  Radio,
  Scale,
  ShieldAlert,
  TrendingUp,
  Users,
  UserCheck,
  X,
} from 'lucide-react';
import { DEMO_ACCOUNTS } from '@/lib/demo-data';
import { WORKSPACES, type WorkspaceProfile } from '@/lib/phase2-data';
import { ThemeToggleButton } from '@/components/providers/ThemeProvider';
import { cn } from '@/lib/utils';
import OverviewModule from './OverviewModule';
import AgentCommandStudio from './AgentCommandStudio';
import SentimentExplorerModule from './SentimentExplorerModule';
import TrendRadarModule from './TrendRadarModule';
import CrisisRoomModule from './CrisisRoomModule';
import { CompetitorBenchmarksView, GeoVisibilityView } from './CompetitorGeoModule';
import LiveStreamAlertsModule from './LiveStreamAlertsModule';
import VisualAnalyzerModule from './VisualAnalyzerModule';
import MultilingualLabModule from './MultilingualLabModule';
import InfluencerGraphModule from './InfluencerGraphModule';
import ExecutiveReportStudio from './ExecutiveReportStudio';
import TeamRbacModule from './TeamRbacModule';

type ModuleKey =
  | 'overview'
  | 'agents'
  | 'sentiment'
  | 'trends'
  | 'crisis'
  | 'livestream'
  | 'visual'
  | 'multilingual'
  | 'influencers'
  | 'competitors'
  | 'geo'
  | 'reports'
  | 'team';

interface UserSession {
  id: string;
  name: string;
  role: string;
  organization: string;
  email: string;
  initials: string;
}

const NAV_GROUPS: Array<{
  group: string;
  items: Array<{
    id: ModuleKey;
    label: string;
    icon: typeof LayoutDashboard;
  }>;
}> = [
  {
    group: 'Core Intelligence',
    items: [
      { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
      { id: 'agents', label: 'Agent Command Studio', icon: Bot },
      { id: 'sentiment', label: 'Sentiment Explorer', icon: Activity },
      { id: 'trends', label: 'Trend Velocity Radar', icon: TrendingUp },
      { id: 'crisis', label: 'Crisis Response Room', icon: ShieldAlert },
    ],
  },
  {
    group: 'Deep AI & Real-Time Labs',
    items: [
      { id: 'livestream', label: 'Live Stream & Alert Rules', icon: Radio },
      { id: 'visual', label: 'Visual Post Analyzer', icon: Eye },
      { id: 'multilingual', label: 'Multilingual & Slang Lab', icon: Languages },
    ],
  },
  {
    group: 'Strategy & Governance',
    items: [
      { id: 'influencers', label: 'Influencer Amplifier Graph', icon: UserCheck },
      { id: 'competitors', label: 'Competitor Benchmarks', icon: Scale },
      { id: 'geo', label: 'GEO & AI Visibility', icon: Globe },
      { id: 'reports', label: 'Executive Report Studio', icon: FileBarChart },
      { id: 'team', label: 'Workspaces & Team RBAC', icon: Users },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function DashboardShell() {
  const router = useRouter();
  const [activeModule, setActiveModule] = useState<ModuleKey>('overview');
  const [timeframe, setTimeframe] = useState<'7D' | '30D' | '90D'>('30D');
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceProfile>(WORKSPACES[0]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [session, setSession] = useState<UserSession>({
    id: DEMO_ACCOUNTS[0].id,
    name: DEMO_ACCOUNTS[0].name,
    role: DEMO_ACCOUNTS[0].role,
    organization: DEMO_ACCOUNTS[0].organization,
    email: DEMO_ACCOUNTS[0].email,
    initials: DEMO_ACCOUNTS[0].initials,
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem('pulsetact_session');
      if (raw) {
        const parsed = JSON.parse(raw) as UserSession;
        if (parsed?.name && parsed?.email) {
          setSession(parsed);
        }
      }
      const savedWsId = localStorage.getItem('pulsetact_workspace_v1');
      if (savedWsId) {
        const matchedWs = WORKSPACES.find((w) => w.id === savedWsId);
        if (matchedWs) setActiveWorkspace(matchedWs);
      }
    } catch {
      // Fallback to default executive demo persona
    }
  }, []);

  function handleSelectWorkspace(ws: WorkspaceProfile) {
    setActiveWorkspace(ws);
    try {
      localStorage.setItem('pulsetact_workspace_v1', ws.id);
    } catch {
      // Ignore storage error
    }
  }

  function handleSignOut() {
    try {
      localStorage.removeItem('pulsetact_session');
    } catch {
      // Ignore storage error
    }
    router.push('/signin');
  }

  const activeNav = ALL_NAV_ITEMS.find((item) => item.id === activeModule) ?? ALL_NAV_ITEMS[0];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-950">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <Link
            href="/"
            className="font-display text-lg font-bold tracking-tight text-[#0B1220] dark:text-white whitespace-nowrap"
          >
            PulseTact
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-md p-1.5 text-slate-500 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="shrink-0 border-b border-slate-200 px-3 py-3 dark:border-slate-800">
          <label htmlFor="workspace-switcher" className="sr-only">
            Active Workspace
          </label>
          <select
            id="workspace-switcher"
            value={activeWorkspace.id}
            onChange={(e) => {
              const next = WORKSPACES.find((w) => w.id === e.target.value);
              if (next) handleSelectWorkspace(next);
            }}
            className="w-full rounded-lg border border-slate-200 bg-[#FAFBFD] px-2.5 py-1.5 text-xs font-medium text-[#0B1220] outline-none transition-colors focus:border-[#1D4ED8] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          >
            {WORKSPACES.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name}
              </option>
            ))}
          </select>
        </div>

        <nav aria-label="Workspace modules" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((section) => (
            <div key={section.group}>
              <p className="px-3 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                {section.group}
              </p>
              <div className="mt-1.5 space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveModule(item.id);
                        setMobileOpen(false);
                      }}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors',
                        isActive
                          ? 'bg-[#0B1220] text-white dark:bg-blue-600 dark:text-white'
                          : 'text-slate-700 hover:bg-[#F3F5F9] hover:text-[#0B1220] dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Active Demo Persona & Provenance */}
      <div className="shrink-0 border-t border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8]/10 font-mono text-xs font-semibold text-[#1D4ED8] dark:bg-blue-500/20 dark:text-blue-400">
            {session.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#0B1220] dark:text-slate-100">
              {session.name}
            </p>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {session.role}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0B1220] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-[11px] text-slate-400 dark:text-slate-500">
          © 2026{' '}
          <a
            href="https://visiontact.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-600 dark:hover:text-slate-300"
          >
            VisionTact
          </a>{' '}
          ·{' '}
          <a
            href="https://saqibmasood.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-600 dark:hover:text-slate-300"
          >
            Saqib Masood
          </a>
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAFBFD] text-[#0B1220] dark:bg-[#090D16] dark:text-slate-100">
      {/* Fixed Desktop Sidebar (260px) */}
      <aside className="hidden w-[260px] shrink-0 border-r border-slate-200 lg:block dark:border-slate-800">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-slate-950/60"
          />
          <div className="relative z-10 w-[260px] max-w-[85vw] border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Workspace Viewport */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Contextual Workspace Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-[#FAFBFD]/95 px-5 backdrop-blur-sm lg:px-8 dark:border-slate-800 dark:bg-[#090D16]/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open workspace navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0 truncate text-sm">
              <span className="text-slate-400 dark:text-slate-500">{activeWorkspace.name}</span>
              <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-[#0B1220] dark:text-white">
                {activeNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeModule === 'overview' && (
              <div className="hidden items-center gap-1 rounded-lg bg-slate-200/70 p-1 sm:flex dark:bg-slate-800">
                {(['7D', '30D', '90D'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={cn(
                      'rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors',
                      timeframe === tf
                        ? 'bg-white text-[#0B1220] shadow-xs dark:bg-slate-950 dark:text-white'
                        : 'text-slate-600 hover:text-[#0B1220] dark:text-slate-300 dark:hover:text-white'
                    )}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            )}

            <ThemeToggleButton />

            {activeModule !== 'agents' && (
              <button
                type="button"
                onClick={() => setActiveModule('agents')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5" />
                Dispatch Agents
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-7 lg:px-8">
          {activeModule === 'overview' && (
            <OverviewModule
              timeframe={timeframe}
              onNavigate={(tab) => setActiveModule(tab as ModuleKey)}
            />
          )}
          {activeModule === 'agents' && <AgentCommandStudio />}
          {activeModule === 'sentiment' && <SentimentExplorerModule />}
          {activeModule === 'trends' && <TrendRadarModule />}
          {activeModule === 'crisis' && <CrisisRoomModule />}
          {activeModule === 'livestream' && <LiveStreamAlertsModule />}
          {activeModule === 'visual' && <VisualAnalyzerModule />}
          {activeModule === 'multilingual' && <MultilingualLabModule />}
          {activeModule === 'influencers' && <InfluencerGraphModule />}
          {activeModule === 'competitors' && <CompetitorBenchmarksView />}
          {activeModule === 'geo' && <GeoVisibilityView />}
          {activeModule === 'reports' && (
            <ExecutiveReportStudio workspaceName={activeWorkspace.name} />
          )}
          {activeModule === 'team' && (
            <TeamRbacModule
              activeWorkspace={activeWorkspace}
              onSelectWorkspace={handleSelectWorkspace}
              currentRole={session.role}
            />
          )}
        </main>
      </div>
    </div>
  );
}
