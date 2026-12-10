'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  INITIAL_TEAM_MEMBERS,
  RBAC_MATRIX,
  WORKSPACES,
  type TeamMember,
  type WorkspaceProfile,
} from '@/lib/phase2-data';
import { cn } from '@/lib/utils';

const TEAM_STORAGE_KEY = 'pulsetact_team_members_v1';

interface TeamRbacModuleProps {
  activeWorkspace: WorkspaceProfile;
  onSelectWorkspace: (ws: WorkspaceProfile) => void;
  currentRole: string;
}

export default function TeamRbacModule({
  activeWorkspace,
  onSelectWorkspace,
  currentRole,
}: TeamRbacModuleProps) {
  const [members, setMembers] = useState<TeamMember[]>(INITIAL_TEAM_MEMBERS);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamMember['role']>('Lead Intelligence Analyst');
  const [inviteError, setInviteError] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(TEAM_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as TeamMember[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMembers(parsed);
        }
      }
    } catch {
      // Fallback to initial members
    }
  }, []);

  function persistMembers(next: TeamMember[]) {
    setMembers(next);
    try {
      localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  }

  function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    setInviteError('');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (inviteName.trim().length < 2 || !emailPattern.test(inviteEmail.trim())) {
      setInviteError('Provide a valid team member name and work email.');
      return;
    }

    const nextMember: TeamMember = {
      id: `tm-${Date.now()}`,
      name: inviteName.trim(),
      email: inviteEmail.trim(),
      role: inviteRole,
      workspace: activeWorkspace.name,
      lastActive: 'Invited just now',
    };
    persistMembers([nextMember, ...members]);
    setInviteName('');
    setInviteEmail('');
  }

  return (
    <div className="space-y-6">
      {/* Multi-Workspace Switcher */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-slate-100">
              Active Client &amp; Brand Workspaces
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Switch isolated brand listening environments with independent alert rules and reports
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Signed-in role: <strong className="text-[#0B1220] dark:text-white">{currentRole}</strong>
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {WORKSPACES.map((ws) => {
            const isActive = activeWorkspace.id === ws.id;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => onSelectWorkspace(ws)}
                className={cn(
                  'rounded-xl border p-4 text-left transition-colors',
                  isActive
                    ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.05] dark:border-blue-500 dark:bg-blue-500/10'
                    : 'border-slate-200 bg-[#FAFBFD] hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700'
                )}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display text-sm font-semibold text-[#0B1220] dark:text-slate-100">
                    {ws.name}
                  </p>
                  <span className="font-mono text-[11px] font-medium text-[#1D4ED8] dark:text-blue-400">
                    {isActive ? 'Active' : 'Switch'}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {ws.domain}
                </p>
                <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">
                  {ws.plan} · {ws.activeChannels} channels · {ws.monitoredLanguages} languages
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Role-Based Access Control Matrix */}
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h3 className="font-display text-base font-semibold text-[#0B1220] dark:text-slate-100">
            Role Permissions Matrix (RBAC)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Enforced capability tiers across Executive, Analyst, Communications, and Client personas
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#FAFBFD] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <th className="px-6 py-3.5">Platform Capability</th>
                <th
                  className={cn(
                    'px-4 py-3.5',
                    currentRole === 'Executive Director' && 'text-[#1D4ED8] dark:text-blue-400'
                  )}
                >
                  Executive Director
                </th>
                <th
                  className={cn(
                    'px-4 py-3.5',
                    currentRole === 'Lead Intelligence Analyst' &&
                      'text-[#1D4ED8] dark:text-blue-400'
                  )}
                >
                  Lead Analyst
                </th>
                <th
                  className={cn(
                    'px-4 py-3.5',
                    currentRole === 'Head of Brand Communications' &&
                      'text-[#1D4ED8] dark:text-blue-400'
                  )}
                >
                  Brand Comms
                </th>
                <th className="px-6 py-3.5">Client Stakeholder</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {RBAC_MATRIX.map((row) => (
                <tr key={row.capability} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="px-6 py-3.5 font-medium text-[#0B1220] dark:text-slate-100">
                    {row.capability}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-emerald-700 dark:text-emerald-400">
                    {row.exec}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">{row.analyst}</td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">{row.comms}</td>
                  <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400">{row.client}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Team Directory & Member Provisioning */}
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h3 className="font-display text-base font-semibold text-[#0B1220] dark:text-slate-100">
            Workspace Team Directory ({members.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#FAFBFD] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <th className="px-6 py-3">Member</th>
                <th className="px-4 py-3">Workspace</th>
                <th className="px-4 py-3">Assigned Role</th>
                <th className="px-4 py-3">Activity</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-[#0B1220] dark:text-slate-100">
                      {member.name}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {member.email}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                    {member.workspace}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      aria-label={`Change role for ${member.name}`}
                      value={member.role}
                      onChange={(e) =>
                        persistMembers(
                          members.map((m) =>
                            m.id === member.id
                              ? { ...m, role: e.target.value as TeamMember['role'] }
                              : m
                          )
                        )
                      }
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    >
                      <option value="Executive Director">Executive Director</option>
                      <option value="Lead Intelligence Analyst">Lead Intelligence Analyst</option>
                      <option value="Head of Brand Communications">
                        Head of Brand Communications
                      </option>
                      <option value="Client Stakeholder">Client Stakeholder</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                    {member.lastActive}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => persistMembers(members.filter((m) => m.id !== member.id))}
                      aria-label={`Remove ${member.name}`}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-700 dark:hover:bg-slate-800 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Invite Member Inline Bar */}
        <form
          onSubmit={handleAddMember}
          className="flex flex-wrap items-end gap-3 border-t border-slate-200 bg-[#FAFBFD] p-4 dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="min-w-[160px] flex-1">
            <label
              htmlFor="tm-name"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
            >
              Team Member Name
            </label>
            <input
              id="tm-name"
              type="text"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="e.g., Zara Siddiqui"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="min-w-[190px] flex-1">
            <label
              htmlFor="tm-email"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
            >
              Work Email
            </label>
            <input
              id="tm-email"
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="zara@visiontact.com"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label
              htmlFor="tm-role"
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
            >
              Role
            </label>
            <select
              id="tm-role"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as TeamMember['role'])}
              className="mt-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#0B1220] outline-none focus:border-[#1D4ED8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="Executive Director">Executive Director</option>
              <option value="Lead Intelligence Analyst">Lead Intelligence Analyst</option>
              <option value="Head of Brand Communications">Head of Brand Communications</option>
              <option value="Client Stakeholder">Client Stakeholder</option>
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Member
          </button>
          {inviteError && (
            <p className="w-full text-xs font-medium text-red-700 dark:text-red-400">
              {inviteError}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
