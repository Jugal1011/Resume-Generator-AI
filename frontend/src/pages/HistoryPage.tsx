import React, { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileText,
  Printer,
  RotateCcw,
  ScrollText,
  Search,
  Sparkles,
} from 'lucide-react';
import type { GeneratedResume, GenerateResumeResult } from '../types/api';
import { triggerPdfDownload } from '../services/api';
import {
  formatFullDate,
  formatRelativeDate,
  parseResumeJson,
  resumeToPlainText,
} from '../utils/parsers';
import { Badge, Button, Card, inputBaseClass } from '../components/ui/Primitives';
import { ResumePaper } from '../components/resume/ResumePaper';
import { useToast } from '../context/ToastContext';

interface HistoryPageProps {
  items: GeneratedResume[];
  loading: boolean;
  selectedId: number | null;
  onSelect: (id: number) => void;
  sessionPdfs: Record<number, GenerateResumeResult>;
  onReuseJob: (item: GeneratedResume) => void;
  onGoToGenerate: () => void;
}

type InspectorTab = 'resume' | 'jd' | 'json';

export const HistoryPage: React.FC<HistoryPageProps> = ({
  items,
  loading,
  selectedId,
  onSelect,
  sessionPdfs,
  onReuseJob,
  onGoToGenerate,
}) => {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('resume');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.jobTitle?.toLowerCase().includes(q) ||
        item.companyName?.toLowerCase().includes(q) ||
        item.jobDescription?.toLowerCase().includes(q) ||
        String(item.id).includes(q),
    );
  }, [items, query]);

  const activeItem = useMemo(() => {
    if (selectedId !== null) {
      const found = filtered.find((i) => i.id === selectedId) ?? items.find((i) => i.id === selectedId);
      if (found) return found;
    }
    return filtered[0] ?? null;
  }, [filtered, items, selectedId]);

  const parsedResume = useMemo(
    () => parseResumeJson(activeItem?.resumeJson),
    [activeItem?.resumeJson],
  );

  const sessionPdf = activeItem ? sessionPdfs[activeItem.id] : undefined;

  const copyText = async (key: string, value: string, label: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    toast.success(`${label} copied`);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="h-[480px] animate-pulse bg-white/70 p-4 lg:col-span-4" >
          <div className="h-9 rounded-lg bg-surface-subtle" />
        </Card>
        <Card className="h-[480px] animate-pulse bg-white/70 p-6 lg:col-span-8">
          <div className="h-6 w-1/3 rounded bg-surface-subtle" />
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <Card className="animate-fade-up flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-subtle text-ink-muted">
          <FileText className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-ink">No resume history yet</h2>
        <p className="mt-1.5 max-w-sm text-sm text-ink-secondary">
          Every resume generated via <code className="rounded bg-surface-subtle px-1 py-0.5 font-mono text-xs">/api/resumes/generate</code> is automatically saved in PostgreSQL and listed here.
        </p>
        <Button
          className="mt-6"
          leftIcon={<Sparkles className="h-4 w-4" />}
          onClick={onGoToGenerate}
        >
          Generate Your First Resume
        </Button>
      </Card>
    );
  }

  return (
    <div className="animate-fade-up grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left column: Searchable list */}
      <Card className="flex max-h-[calc(100vh-140px)] flex-col overflow-hidden lg:col-span-4">
        <div className="border-b border-border-hairline p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, company, or #ID…"
              className={`${inputBaseClass} pl-9 py-2`}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-muted">
            <span>
              Showing {filtered.length} of {items.length} resumes
            </span>
            <span className="font-mono">Newest first</span>
          </div>
        </div>

        <div className="flex-1 divide-y divide-border-hairline overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-ink-muted">
              No resumes match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item) => {
              const selected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className={`flex w-full flex-col gap-1 px-4 py-3.5 text-left transition cursor-pointer ${
                    selected
                      ? 'border-l-[3px] border-l-brand bg-brand-soft/65'
                      : 'border-l-[3px] border-l-transparent hover:bg-canvas/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-sm font-semibold leading-snug ${selected ? 'text-brand-ink' : 'text-ink'}`}>
                      {item.jobTitle}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] font-medium text-ink-muted">
                      #{item.id}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-secondary">
                    <span className="truncate">{item.companyName || 'Company not specified'}</span>
                    <span className="shrink-0 text-[11px] text-ink-muted">
                      {formatRelativeDate(item.createdAt)}
                    </span>
                  </div>
                  {sessionPdfs[item.id] && (
                    <div className="mt-1">
                      <Badge tone="brand" className="text-[10px] py-0 px-2">
                        PDF cached
                      </Badge>
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </Card>

      {/* Right column: Inspector */}
      <div className="lg:col-span-8">
        {activeItem ? (
          <Card className="flex max-h-[calc(100vh-140px)] flex-col overflow-hidden">
            {/* Inspector Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-hairline px-6 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-base font-bold text-ink">{activeItem.jobTitle}</h2>
                  <Badge tone="neutral">
                    <span className="font-mono text-[11px]">#{activeItem.id}</span>
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  {activeItem.companyName || 'Target Company'} · Created {formatFullDate(activeItem.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  onClick={() => onReuseJob(activeItem)}
                >
                  Reuse JD
                </Button>
                {sessionPdf ? (
                  <Button
                    size="sm"
                    leftIcon={<Download className="h-3.5 w-3.5" />}
                    onClick={() => triggerPdfDownload(sessionPdf.objectUrl, sessionPdf.filename)}
                  >
                    Download PDF
                  </Button>
                ) : parsedResume ? (
                  <Button
                    size="sm"
                    leftIcon={<Printer className="h-3.5 w-3.5" />}
                    onClick={() => {
                      setInspectorTab('resume');
                      window.setTimeout(() => window.print(), 80);
                    }}
                  >
                    Print / Save PDF
                  </Button>
                ) : null}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline bg-canvas/60 px-6 py-2">
              <div className="inline-flex gap-1">
                {(
                  [
                    { id: 'resume', label: 'Formatted Resume', icon: FileText },
                    { id: 'jd', label: 'Job Description', icon: ScrollText },
                    { id: 'json', label: 'Raw JSON', icon: Code2 },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = inspectorTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setInspectorTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                        active
                          ? 'bg-white text-ink shadow-xs ring-1 ring-border-hairline'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {inspectorTab === 'resume' && parsedResume && (
                <button
                  type="button"
                  onClick={() => copyText('plain', resumeToPlainText(parsedResume), 'Plain text resume')}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-secondary hover:bg-white hover:text-ink cursor-pointer"
                >
                  {copiedKey === 'plain' ? <Check className="h-3.5 w-3.5 text-brand" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy Text
                </button>
              )}
              {inspectorTab === 'jd' && (
                <button
                  type="button"
                  onClick={() => copyText('jd', activeItem.jobDescription, 'Job description')}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-secondary hover:bg-white hover:text-ink cursor-pointer"
                >
                  {copiedKey === 'jd' ? <Check className="h-3.5 w-3.5 text-brand" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy JD
                </button>
              )}
              {inspectorTab === 'json' && (
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      'json',
                      parsedResume ? JSON.stringify(parsedResume, null, 2) : activeItem.resumeJson,
                      'Resume JSON',
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-secondary hover:bg-white hover:text-ink cursor-pointer"
                >
                  {copiedKey === 'json' ? <Check className="h-3.5 w-3.5 text-brand" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy JSON
                </button>
              )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-auto bg-[#EFECE6]/70 p-4 sm:p-6">
              {inspectorTab === 'resume' &&
                (parsedResume ? (
                  <ResumePaper resume={parsedResume} printable />
                ) : (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                    Could not parse stored `resumeJson`. Switch to the Raw JSON tab to inspect it.
                  </div>
                ))}

              {inspectorTab === 'jd' && (
                <div className="mx-auto max-w-3xl rounded-xl border border-border-hairline bg-white p-6">
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink">
                    {activeItem.jobDescription}
                  </pre>
                </div>
              )}

              {inspectorTab === 'json' && (
                <div className="mx-auto max-w-3xl overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-5">
                  <pre className="font-mono text-xs leading-relaxed text-emerald-200">
                    {parsedResume
                      ? JSON.stringify(parsedResume, null, 2)
                      : activeItem.resumeJson}
                  </pre>
                </div>
              )}
            </div>
          </Card>
        ) : (
          <Card className="flex h-64 items-center justify-center text-sm text-ink-muted">
            Select a resume from the list to inspect details.
          </Card>
        )}
      </div>
    </div>
  );
};
