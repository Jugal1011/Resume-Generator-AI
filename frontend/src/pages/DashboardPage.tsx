import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Sparkles,
  UserRound,
  Wrench,
} from 'lucide-react';
import type { BackendStatus, GeneratedResume, MasterProfile, NavTab } from '../types/api';
import { computeProfileCompleteness, formatRelativeDate } from '../utils/parsers';
import { Badge, Button, Card } from '../components/ui/Primitives';

interface DashboardPageProps {
  status: BackendStatus;
  profile: MasterProfile | null;
  history: GeneratedResume[];
  onNavigate: (tab: NavTab) => void;
  onInspectHistory: (item: GeneratedResume) => void;
  onRetryConnection: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  status,
  profile,
  history,
  onNavigate,
  onInspectHistory,
  onRetryConnection,
}) => {
  const completeness = computeProfileCompleteness(profile);
  const latestResume = history[0] ?? null;
  const firstName = profile?.fullName?.trim().split(/\s+/)[0] || '';

  return (
    <div className="animate-fade-up space-y-6">
      {/* Status Banner when offline or missing profile */}
      {status === 'offline' && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50/80 px-5 py-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="text-sm font-semibold text-rose-900">Backend API is offline</p>
              <p className="mt-0.5 text-xs text-rose-800/85">
                Start PostgreSQL (<code className="rounded bg-white/70 px-1 py-0.5 font-mono">docker compose up -d</code>) and Spring Boot (
                <code className="rounded bg-white/70 px-1 py-0.5 font-mono">mvn spring-boot:run</code>) in{' '}
                <code className="rounded bg-white/70 px-1 py-0.5 font-mono">backend/</code>, then retry.
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={onRetryConnection}>
            Retry Connection
          </Button>
        </div>
      )}

      {status === 'needs-profile' && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-4">
          <div className="flex items-start gap-3">
            <UserRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-950">Welcome! Create your Master Profile first</p>
              <p className="mt-0.5 text-xs text-amber-900/80">
                Save your verified skills, experience, projects, and education so the AI can tailor truthful resumes for any job description.
              </p>
            </div>
          </div>
          <Button size="sm" onClick={() => onNavigate('profile')} leftIcon={<ArrowRight className="h-3.5 w-3.5" />}>
            Set Up Profile
          </Button>
        </div>
      )}

      {/* Hero banner */}
      <section className="relative overflow-hidden rounded-3xl border border-border-hairline bg-white px-6 py-7 sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-100/55 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-28 h-52 w-52 rounded-full bg-amber-100/45 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-3">
            <Badge tone={status === 'ready' ? 'brand' : 'amber'}>
              <span className={`h-1.5 w-1.5 rounded-full ${status === 'ready' ? 'bg-brand' : 'bg-amber-500'}`} />
              Fact-Grounded AI Resume Studio
            </Badge>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {firstName ? `Ready to tailor, ${firstName}?` : 'Build tailored, ATS-ready resumes in seconds.'}
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              Paste any job description and ResumeForge aligns it strictly against your verified Master Profile — zero fabricated skills, crisp A4 PDF export, and searchable history.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button size="lg" leftIcon={<Sparkles className="h-4 w-4" />} onClick={() => onNavigate('generate')}>
                Tailor New Resume
              </Button>
              <Button variant="secondary" size="lg" leftIcon={<UserRound className="h-4 w-4" />} onClick={() => onNavigate('profile')}>
                {profile?.id ? 'Edit Master Profile' : 'Create Profile'}
              </Button>
            </div>
          </div>

          {/* 3-step visual summary */}
          <div className="grid shrink-0 grid-cols-1 gap-2.5 sm:grid-cols-3 lg:w-[400px] lg:grid-cols-1">
            {[
              { step: '01', title: 'Maintain Master Profile', desc: 'Store verified facts once via PUT /api/profile' },
              { step: '02', title: 'Analyze Job Description', desc: 'AI extracts role skills & prioritizes matches' },
              { step: '03', title: 'Download Tailored PDF', desc: 'Instant A4 PDF saved to resume history' },
            ].map((s) => (
              <div
                key={s.step}
                className="flex items-start gap-3 rounded-xl border border-border-hairline bg-canvas/70 px-3.5 py-2.5 backdrop-blur-xs"
              >
                <span className="font-mono text-xs font-bold text-brand">{s.step}</span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink">{s.title}</div>
                  <div className="text-[11px] text-ink-muted">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wide">Profile Score</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <UserRound className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink">{completeness.score}%</span>
            <span className="text-xs text-ink-muted">
              {completeness.completedCount}/{completeness.totalCount} fields
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
            <div
              className="h-full rounded-full bg-brand transition-all duration-500"
              style={{ width: `${completeness.score}%` }}
            />
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wide">Skills Indexed</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Wrench className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink">{profile?.skills.length ?? 0}</span>
            <span className="text-xs text-ink-muted">verified skills</span>
          </div>
          <p className="mt-2 truncate text-xs text-ink-secondary">
            {profile?.skills.length
              ? profile.skills.slice(0, 3).join(', ')
              : 'Add skills in Master Profile'}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wide">Resumes Created</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-ink">{history.length}</span>
            <span className="text-xs text-ink-muted">saved in DB</span>
          </div>
          <p className="mt-2 truncate text-xs text-ink-secondary">
            {profile?.experience.length ?? 0} roles · {profile?.projects.length ?? 0} projects
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wide">Latest Tailoring</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="block truncate font-display text-lg font-bold text-ink">
              {latestResume?.jobTitle || 'None yet'}
            </span>
          </div>
          <p className="mt-1.5 truncate text-xs text-ink-secondary">
            {latestResume
              ? `${latestResume.companyName || 'Target Company'} · ${formatRelativeDate(latestResume.createdAt)}`
              : 'Generate your first tailored PDF'}
          </p>
        </Card>
      </div>

      {/* Bottom 2-column grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Recent Resumes */}
        <Card className="flex flex-col p-6 lg:col-span-3">
          <div className="flex items-center justify-between gap-2 pb-4">
            <div>
              <h3 className="text-base font-bold text-ink">Recent Tailored Resumes</h3>
              <p className="text-xs text-ink-secondary">Click any entry to inspect the generated content or reuse the JD.</p>
            </div>
            {history.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => onNavigate('history')}>
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-canvas/50 px-6 py-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-xs ring-1 ring-border-hairline">
                <Briefcase className="h-5 w-5 text-ink-muted" />
              </div>
              <p className="mt-3 text-sm font-semibold text-ink">No tailored resumes yet</p>
              <p className="mt-1 max-w-xs text-xs text-ink-muted">
                Once you generate a resume, it will appear here with full preview and job description history.
              </p>
              <Button
                size="sm"
                className="mt-4"
                leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                onClick={() => onNavigate('generate')}
              >
                Generate First Resume
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border-hairline">
              {history.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onInspectHistory(item)}
                  className="group flex w-full items-center justify-between gap-4 py-3.5 text-left transition hover:bg-canvas/60 px-2 -mx-2 rounded-xl cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-hairline bg-canvas text-ink-secondary group-hover:border-brand/30 group-hover:bg-brand-soft group-hover:text-brand">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-ink group-hover:text-brand">
                        {item.jobTitle}
                      </div>
                      <div className="truncate text-xs text-ink-muted">
                        {item.companyName || 'Company not specified'} ·{' '}
                        <span className="font-mono">#{item.id}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden text-xs text-ink-muted sm:inline">
                      {formatRelativeDate(item.createdAt)}
                    </span>
                    <ArrowRight className="h-4 w-4 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* Completeness Checklist */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-2 pb-4">
            <div>
              <h3 className="text-base font-bold text-ink">Profile Readiness</h3>
              <p className="text-xs text-ink-secondary">Stronger facts produce sharper tailoring.</p>
            </div>
            <Badge tone={completeness.score === 100 ? 'brand' : 'slate'}>
              {completeness.score}%
            </Badge>
          </div>

          <ul className="space-y-2.5">
            {completeness.checks.map((check) => (
              <li key={check.label} className="flex items-center gap-2.5 text-sm">
                {check.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-border-strong" />
                )}
                <span className={check.done ? 'text-ink-secondary line-through decoration-border-strong' : 'font-medium text-ink'}>
                  {check.label}
                </span>
              </li>
            ))}
          </ul>

          <Button
            variant="secondary"
            size="sm"
            className="mt-5 w-full"
            onClick={() => onNavigate('profile')}
          >
            Open Master Profile Editor
          </Button>
        </Card>
      </div>
    </div>
  );
};
