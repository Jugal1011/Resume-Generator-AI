import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eraser,
  FileText,
  Loader2,
  Sparkles,
  UserRound,
  Wand2,
} from 'lucide-react';
import type {
  BackendStatus,
  GenerateResumeResult,
  JobRequest,
  MasterProfile,
  TailoredResume,
} from '../types/api';
import { ApiError } from '../services/api';
import {
  computeProfileCompleteness,
  formatFriendlyError,
  SAMPLE_JOB_DESCRIPTION,
} from '../utils/parsers';
import { Badge, Button, Card, Field, inputBaseClass } from '../components/ui/Primitives';
import { PdfViewerPane } from '../components/resume/PdfViewerPane';

interface GeneratePageProps {
  status: BackendStatus;
  profile: MasterProfile | null;
  form: JobRequest;
  onFormChange: (next: JobRequest) => void;
  onGenerate: () => Promise<void>;
  generating: boolean;
  error: ApiError | null;
  result: GenerateResumeResult | null;
  structuredResume: TailoredResume | null;
  onGoToProfile: () => void;
}

const PIPELINE_STEPS = [
  { label: 'Analyzing job description', desc: 'Extracting required skills, responsibilities & seniority' },
  { label: 'Tailoring verified facts', desc: 'Aligning your Master Profile without fabricating details' },
  { label: 'Checking identity & rendering PDF', desc: 'Building ATS-friendly A4 document and saving history' },
];

export const GeneratePage: React.FC<GeneratePageProps> = ({
  status,
  profile,
  form,
  onFormChange,
  onGenerate,
  generating,
  error,
  result,
  structuredResume,
  onGoToProfile,
}) => {
  const [activeStage, setActiveStage] = useState(0);
  const completeness = computeProfileCompleteness(profile);

  useEffect(() => {
    if (!generating) {
      setActiveStage(0);
      return;
    }
    const t1 = window.setTimeout(() => setActiveStage(1), 2800);
    const t2 = window.setTimeout(() => setActiveStage(2), 7500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [generating]);

  const canSubmit =
    form.jobTitle.trim().length > 0 && form.jobDescription.trim().length > 0 && !generating;

  const friendlyError = error ? formatFriendlyError(error.message, error.status) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    await onGenerate();
  };

  const loadSample = () => {
    onFormChange({
      companyName: 'Example Technologies',
      jobTitle: 'Java Backend Developer',
      jobDescription: SAMPLE_JOB_DESCRIPTION,
    });
  };

  return (
    <div className="animate-fade-up grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left pane: Job Request Form */}
      <div className="space-y-4 xl:col-span-5">
        {status === 'needs-profile' && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-2.5">
              <UserRound className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-700" />
              <div>
                <p className="text-xs font-semibold text-amber-950">Master Profile required</p>
                <p className="mt-0.5 text-xs text-amber-900/80">
                  Save your profile before generating so the backend has your verified career facts.
                </p>
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={onGoToProfile}>
              Create
            </Button>
          </div>
        )}

        <Card className="p-6">
          <div className="mb-5 flex items-start justify-between gap-3 border-b border-border-hairline pb-4">
            <div>
              <h2 className="text-base font-bold text-ink">Target Job Details</h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Submits directly to <code className="rounded bg-surface-subtle px-1 py-0.5 font-mono text-[11px]">POST /api/resumes/generate</code>
              </p>
            </div>
            <button
              type="button"
              onClick={loadSample}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border-hairline bg-surface-subtle px-2.5 py-1.5 text-[11px] font-medium text-ink-secondary transition hover:border-brand/40 hover:bg-brand-soft hover:text-brand-ink cursor-pointer"
            >
              <Wand2 className="h-3 w-3" />
              Load Sample
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Company Name" htmlFor="companyName" hint="Optional">
              <input
                id="companyName"
                type="text"
                value={form.companyName}
                onChange={(e) => onFormChange({ ...form, companyName: e.target.value })}
                placeholder="e.g. Stripe, Atlassian, Example Technologies"
                className={inputBaseClass}
              />
            </Field>

            <Field label="Job Title" htmlFor="jobTitle" required>
              <input
                id="jobTitle"
                type="text"
                required
                value={form.jobTitle}
                onChange={(e) => onFormChange({ ...form, jobTitle: e.target.value })}
                placeholder="e.g. Java Backend Developer"
                className={inputBaseClass}
              />
            </Field>

            <Field
              label="Job Description"
              htmlFor="jobDescription"
              required
              hint={`${form.jobDescription.length} chars`}
            >
              <textarea
                id="jobDescription"
                required
                rows={12}
                maxLength={12000}
                value={form.jobDescription}
                onChange={(e) => onFormChange({ ...form, jobDescription: e.target.value })}
                placeholder="Paste the complete job description here (responsibilities, required skills, qualifications)…"
                className={`${inputBaseClass} resize-y leading-relaxed`}
              />
            </Field>

            {/* Profile summary bar */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border-hairline bg-canvas/70 px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-ink">
                  Tailoring for: {profile?.fullName || 'No profile set'}
                </div>
                <div className="text-[11px] text-ink-muted">
                  {profile
                    ? `${profile.skills.length} skills · ${profile.experience.length} roles · ${profile.projects.length} projects`
                    : 'Create your Master Profile first'}
                </div>
              </div>
              <Badge tone={completeness.score >= 75 ? 'brand' : 'amber'}>
                {completeness.score}%
              </Badge>
            </div>

            {error && friendlyError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/90 p-3.5">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-bold text-rose-900">{friendlyError.title}</p>
                    <p className="break-words text-xs text-rose-800/90">{error.message}</p>
                    {friendlyError.hint && (
                      <p className="text-[11px] leading-relaxed text-rose-700/90">{friendlyError.hint}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <Button
                type="submit"
                size="lg"
                loading={generating}
                disabled={!canSubmit}
                leftIcon={<Sparkles className="h-4 w-4" />}
                className="flex-1"
              >
                {generating ? 'Tailoring Resume…' : 'Generate Tailored PDF'}
              </Button>
              {(form.companyName || form.jobTitle || form.jobDescription) && !generating && (
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={() => onFormChange({ companyName: '', jobTitle: '', jobDescription: '' })}
                  title="Clear form"
                  aria-label="Clear form"
                >
                  <Eraser className="h-4 w-4" />
                </Button>
              )}
            </div>
          </form>
        </Card>

        <div className="rounded-xl border border-border-hairline bg-white/70 px-4 py-3 text-[11px] leading-relaxed text-ink-muted">
          <strong className="font-semibold text-ink-secondary">Accuracy reminder:</strong> Review every generated bullet before applying. The backend enforces a full-name identity check, not full semantic fact verification.
        </div>
      </div>

      {/* Right pane: Live Preview / Progress / Empty Blueprint */}
      <div className="xl:col-span-7">
        {generating ? (
          <Card className="flex min-h-[640px] flex-col items-center justify-center p-8">
            <div className="w-full max-w-md space-y-8">
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand ring-1 ring-emerald-200">
                  <Loader2 className="h-7 w-7 animate-spin" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink">Crafting your tailored resume</h3>
                <p className="mt-1 text-xs text-ink-secondary">
                  This usually takes 10–30 seconds depending on the AI model response time.
                </p>
              </div>

              <div className="space-y-3">
                {PIPELINE_STEPS.map((step, idx) => {
                  const done = idx < activeStage;
                  const active = idx === activeStage;
                  return (
                    <div
                      key={step.label}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 transition-all ${
                        active
                          ? 'border-emerald-200 bg-brand-soft/60'
                          : done
                            ? 'border-border-hairline bg-white'
                            : 'border-border-hairline bg-canvas/50 opacity-55'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {done ? (
                          <CheckCircle2 className="h-4.5 w-4.5 text-brand" />
                        ) : active ? (
                          <Loader2 className="h-4.5 w-4.5 animate-spin text-brand" />
                        ) : (
                          <div className="h-4.5 w-4.5 rounded-full border-2 border-border-strong" />
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-ink">{step.label}</div>
                        <div className="text-[11px] text-ink-muted">{step.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        ) : result ? (
          <PdfViewerPane result={result} structuredResume={structuredResume} />
        ) : (
          <Card className="flex min-h-[640px] flex-col items-center justify-center bg-[#EFECE6]/55 p-8 text-center">
            {/* Subtle decorative A4 blueprint */}
            <div className="paper-sheet mb-6 w-full max-w-[260px] rounded-lg bg-white p-5 text-left opacity-90">
              <div className="h-4 w-32 rounded bg-slate-900/90" />
              <div className="mt-1.5 h-2 w-24 rounded bg-brand/70" />
              <div className="mt-2 flex gap-1.5">
                <div className="h-1.5 w-12 rounded bg-slate-200" />
                <div className="h-1.5 w-10 rounded bg-slate-200" />
                <div className="h-1.5 w-14 rounded bg-slate-200" />
              </div>
              <div className="my-3.5 h-px bg-slate-200" />
              <div className="space-y-1.5">
                <div className="h-2 w-20 rounded bg-slate-300" />
                <div className="h-1.5 w-full rounded bg-slate-100" />
                <div className="h-1.5 w-11/12 rounded bg-slate-100" />
                <div className="h-1.5 w-4/5 rounded bg-slate-100" />
              </div>
              <div className="mt-4 flex flex-wrap gap-1">
                {['Java', 'Spring', 'SQL', 'Docker'].map((tag) => (
                  <span key={tag} className="rounded bg-slate-100 px-1.5 py-0.5 text-[8px] font-medium text-slate-400">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-4 space-y-1.5">
                <div className="h-2 w-16 rounded bg-slate-300" />
                <div className="h-1.5 w-full rounded bg-slate-100" />
                <div className="h-1.5 w-5/6 rounded bg-slate-100" />
              </div>
            </div>

            <div className="flex items-center gap-2 text-ink">
              <FileText className="h-4.5 w-4.5 text-brand" />
              <h3 className="text-base font-bold">Your tailored A4 PDF appears here</h3>
            </div>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-secondary">
              Fill in the job title and paste the job description on the left. Once generated, you can preview the backend PDF, switch to Editorial View, print, or download.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};
