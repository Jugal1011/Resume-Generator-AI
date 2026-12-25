import React, { useState } from 'react';
import {
  FileText,
  History,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import type { BackendStatus, MasterProfile, NavTab } from '../../types/api';
import { getInitials } from '../../utils/parsers';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  status: BackendStatus;
  profile: MasterProfile | null;
  historyCount: number;
  profileDirty: boolean;
  onRefresh: () => void;
  refreshing: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; description: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Overview', description: 'Workspace summary', icon: LayoutDashboard },
  { id: 'generate', label: 'Tailor Resume', description: 'AI PDF generator', icon: Sparkles },
  { id: 'profile', label: 'Master Profile', description: 'Verified facts bank', icon: UserRound },
  { id: 'history', label: 'History', description: 'Past applications', icon: History },
];

const STATUS_META: Record<BackendStatus, { label: string; dot: string; sub: string }> = {
  connecting: { label: 'Connecting…', dot: 'bg-sky-500', sub: 'Checking Spring Boot API' },
  ready: { label: 'API Connected', dot: 'bg-emerald-500', sub: 'localhost:8080 ready' },
  'needs-profile': { label: 'Setup Needed', dot: 'bg-amber-500', sub: 'Create master profile' },
  offline: { label: 'API Offline', dot: 'bg-rose-500', sub: 'Start backend on :8080' },
};

const PAGE_TITLES: Record<NavTab, { title: string; subtitle: string }> = {
  dashboard: { title: 'Overview', subtitle: 'Manage your verified career data and tailor ATS-friendly resumes.' },
  generate: { title: 'Tailor & Generate', subtitle: 'Match a job description to your master profile and export a clean PDF.' },
  profile: { title: 'Master Profile', subtitle: 'Your single source of truth. The AI only uses verified facts saved here.' },
  history: { title: 'Resume History', subtitle: 'Inspect, copy, print, or reuse job descriptions from past generations.' },
};

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  status,
  profile,
  historyCount,
  profileDirty,
  onRefresh,
  refreshing,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const statusMeta = STATUS_META[status];
  const pageMeta = PAGE_TITLES[activeTab];

  const handleNav = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-border-hairline px-5 py-4.5">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
            <FileText className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="font-display text-sm font-bold tracking-tight text-ink">ResumeForge</div>
            <div className="text-[11px] font-medium text-ink-muted">AI Tailoring Studio</div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary">
        <div className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-ink-muted uppercase">
          Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer ${
                active
                  ? 'bg-brand-soft text-brand-ink ring-1 ring-emerald-200/80'
                  : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                  active
                    ? 'bg-brand text-white shadow-xs'
                    : 'bg-surface-subtle text-ink-muted group-hover:bg-white group-hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`truncate text-sm ${active ? 'font-semibold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                  {item.id === 'history' && historyCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                        active ? 'bg-brand/15 text-brand-ink' : 'bg-surface-subtle text-ink-muted'
                      }`}
                    >
                      {historyCount}
                    </span>
                  )}
                  {item.id === 'profile' && profileDirty && (
                    <span className="h-2 w-2 rounded-full bg-amber-500" title="Unsaved changes" />
                  )}
                  {item.id === 'profile' && !profileDirty && status === 'needs-profile' && (
                    <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                      New
                    </span>
                  )}
                </div>
                <div className={`truncate text-[11px] ${active ? 'text-brand-ink/75' : 'text-ink-muted'}`}>
                  {item.description}
                </div>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Bottom status & profile card */}
      <div className="space-y-3 border-t border-border-hairline p-4">
        <div className="rounded-xl border border-border-hairline bg-canvas/70 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                {status === 'ready' && (
                  <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                )}
                <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${statusMeta.dot}`} />
              </span>
              <span className="text-xs font-semibold text-ink">{statusMeta.label}</span>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="rounded-md p-1 text-ink-muted transition hover:bg-white hover:text-ink disabled:opacity-50 cursor-pointer"
              title="Refresh API status"
              aria-label="Refresh API status"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <p className="mt-1 pl-4.5 font-mono text-[10px] text-ink-muted">{statusMeta.sub}</p>
        </div>

        <button
          type="button"
          onClick={() => handleNav('profile')}
          className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition hover:bg-surface-subtle cursor-pointer"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
            {getInitials(profile?.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-ink">
              {profile?.fullName?.trim() || 'No Profile Yet'}
            </div>
            <div className="truncate text-[11px] text-ink-muted">
              {profile?.email?.trim() || 'Click to set up profile'}
            </div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border-hairline lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-border-hairline shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border-hairline bg-canvas/85 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-border-strong bg-white p-2 text-ink-secondary hover:text-ink lg:hidden cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold text-ink sm:text-xl">{pageMeta.title}</h1>
              <p className="hidden truncate text-xs text-ink-secondary sm:block">{pageMeta.subtitle}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeTab !== 'generate' && (
              <button
                type="button"
                onClick={() => onSelectTab('generate')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-brand-hover cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Tailor New Resume</span>
                <span className="sm:hidden">Tailor</span>
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};
