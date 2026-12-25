import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { GeneratePage } from './pages/GeneratePage';
import { ProfilePage } from './pages/ProfilePage';
import { HistoryPage } from './pages/HistoryPage';
import { ToastProvider, useToast } from './context/ToastContext';
import {
  ApiError,
  generateResume,
  getProfile,
  getResumeHistory,
  saveProfile,
} from './services/api';
import {
  EMPTY_PROFILE,
  formatFriendlyError,
  parseResumeJson,
} from './utils/parsers';
import type {
  BackendStatus,
  GeneratedResume,
  GenerateResumeResult,
  JobRequest,
  MasterProfile,
  NavTab,
  TailoredResume,
} from './types/api';

const WorkspaceApp: React.FC = () => {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [status, setStatus] = useState<BackendStatus>('connecting');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [savedProfile, setSavedProfile] = useState<MasterProfile | null>(null);
  const [profileDraft, setProfileDraft] = useState<MasterProfile>(EMPTY_PROFILE);
  const [savingProfile, setSavingProfile] = useState(false);

  const [history, setHistory] = useState<GeneratedResume[]>([]);
  const [selectedHistoryId, setSelectedHistoryId] = useState<number | null>(null);

  const [jobForm, setJobForm] = useState<JobRequest>({
    companyName: '',
    jobTitle: '',
    jobDescription: '',
  });
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<ApiError | null>(null);
  const [latestResult, setLatestResult] = useState<GenerateResumeResult | null>(null);
  const [latestStructured, setLatestStructured] = useState<TailoredResume | null>(null);
  const [sessionPdfs, setSessionPdfs] = useState<Record<number, GenerateResumeResult>>({});

  // Track object URLs for cleanup on unmount
  const createdUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const isProfileDirty = useMemo(() => {
    const baseline = savedProfile ?? EMPTY_PROFILE;
    return JSON.stringify(profileDraft) !== JSON.stringify(baseline);
  }, [profileDraft, savedProfile]);

  const loadWorkspaceData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const [profileOutcome, historyOutcome] = await Promise.allSettled([
        getProfile(),
        getResumeHistory(),
      ]);

      let backendReachable = false;

      if (historyOutcome.status === 'fulfilled') {
        backendReachable = true;
        setHistory(historyOutcome.value);
      } else {
        const err = historyOutcome.reason;
        if (err instanceof ApiError && !err.isNetworkError) {
          backendReachable = true;
        }
      }

      if (profileOutcome.status === 'fulfilled') {
        backendReachable = true;
        setSavedProfile(profileOutcome.value);
        setProfileDraft((prev) =>
          // Preserve unsaved edits during manual refresh if user already started editing
          isManual && prev.fullName && JSON.stringify(prev) !== JSON.stringify(EMPTY_PROFILE)
            ? prev
            : profileOutcome.value,
        );
        setStatus('ready');
      } else {
        const err = profileOutcome.reason;
        if (err instanceof ApiError && err.isNetworkError) {
          setStatus('offline');
        } else if (
          err instanceof ApiError &&
          (err.status === 404 || err.message.toLowerCase().includes('create master profile first'))
        ) {
          setSavedProfile(null);
          setStatus('needs-profile');
        } else if (backendReachable) {
          setSavedProfile(null);
          setStatus('needs-profile');
        } else {
          setStatus('offline');
        }
      }

      if (isManual) {
        if (profileOutcome.status === 'fulfilled' || historyOutcome.status === 'fulfilled') {
          toast.success('Workspace synced with backend');
        } else {
          toast.error('Backend unreachable', 'Verify Spring Boot is running on port 8080.');
        }
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadWorkspaceData(false);
  }, [loadWorkspaceData]);

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const payload: MasterProfile = {
        ...profileDraft,
        skills: profileDraft.skills.map((s) => s.trim()).filter(Boolean),
        experience: profileDraft.experience.map((s) => s.trim()).filter(Boolean),
        projects: profileDraft.projects.map((s) => s.trim()).filter(Boolean),
        education: profileDraft.education.map((s) => s.trim()).filter(Boolean),
      };
      const saved = await saveProfile(payload);
      setSavedProfile(saved);
      setProfileDraft(saved);
      setStatus('ready');
      toast.success('Master Profile saved', 'Your verified career facts are now stored in PostgreSQL.');
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError('Failed to save profile', 500);
      const friendly = formatFriendlyError(apiErr.message, apiErr.status);
      toast.error(friendly.title, apiErr.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setGenerateError(null);
    try {
      const result = await generateResume({
        companyName: jobForm.companyName.trim(),
        jobTitle: jobForm.jobTitle.trim(),
        jobDescription: jobForm.jobDescription.trim(),
      });
      createdUrlsRef.current.push(result.objectUrl);
      setLatestResult(result);

      if (result.id !== null) {
        setSessionPdfs((prev) => ({ ...prev, [result.id!]: result }));
      }

      // Refresh history so the newly created entry & parsed JSON appear immediately
      try {
        const updatedHistory = await getResumeHistory();
        setHistory(updatedHistory);
        const match = result.id
          ? updatedHistory.find((item) => item.id === result.id)
          : updatedHistory[0];
        setLatestStructured(match ? parseResumeJson(match.resumeJson) : null);
      } catch {
        setLatestStructured(null);
      }

      toast.success(
        result.id ? `Tailored resume #${result.id} ready!` : 'Tailored resume ready!',
        'Preview the PDF or click Download PDF to save a copy.',
      );
    } catch (err) {
      const apiErr =
        err instanceof ApiError
          ? err
          : new ApiError(err instanceof Error ? err.message : 'Resume generation failed', 500);
      setGenerateError(apiErr);
      const friendly = formatFriendlyError(apiErr.message, apiErr.status);
      toast.error(friendly.title, friendly.hint ?? apiErr.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleInspectHistory = (item: GeneratedResume) => {
    setSelectedHistoryId(item.id);
    setActiveTab('history');
  };

  const handleReuseJob = (item: GeneratedResume) => {
    setJobForm({
      companyName: item.companyName ?? '',
      jobTitle: item.jobTitle ?? '',
      jobDescription: item.jobDescription ?? '',
    });
    setGenerateError(null);
    setActiveTab('generate');
    toast.info('Job details loaded', 'Edit any field and generate a fresh tailored PDF.');
  };

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      status={status}
      profile={savedProfile ?? (isProfileDirty ? profileDraft : null)}
      historyCount={history.length}
      profileDirty={isProfileDirty}
      onRefresh={() => void loadWorkspaceData(true)}
      refreshing={refreshing}
    >
      {activeTab === 'dashboard' && (
        <DashboardPage
          status={status}
          profile={savedProfile}
          history={history}
          onNavigate={setActiveTab}
          onInspectHistory={handleInspectHistory}
          onRetryConnection={() => void loadWorkspaceData(true)}
        />
      )}

      {activeTab === 'generate' && (
        <GeneratePage
          status={status}
          profile={savedProfile}
          form={jobForm}
          onFormChange={setJobForm}
          onGenerate={handleGenerate}
          generating={generating}
          error={generateError}
          result={latestResult}
          structuredResume={latestStructured}
          onGoToProfile={() => setActiveTab('profile')}
        />
      )}

      {activeTab === 'profile' && (
        <ProfilePage
          draft={profileDraft}
          isDirty={isProfileDirty}
          saving={savingProfile}
          loading={loading}
          onChange={setProfileDraft}
          onSave={handleSaveProfile}
          onDiscard={() => setProfileDraft(savedProfile ?? EMPTY_PROFILE)}
        />
      )}

      {activeTab === 'history' && (
        <HistoryPage
          items={history}
          loading={loading}
          selectedId={selectedHistoryId}
          onSelect={setSelectedHistoryId}
          sessionPdfs={sessionPdfs}
          onReuseJob={handleReuseJob}
          onGoToGenerate={() => setActiveTab('generate')}
        />
      )}
    </AppShell>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <WorkspaceApp />
    </ToastProvider>
  );
}
