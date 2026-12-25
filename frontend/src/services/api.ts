import type {
  GeneratedResume,
  GenerateResumeResult,
  JobRequest,
  MasterProfile,
} from '../types/api';

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  isNetworkError: boolean;
  details?: string;

  constructor(message: string, status: number, options?: { isNetworkError?: boolean; details?: string }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = options?.isNetworkError ?? false;
    this.details = options?.details;
  }
}

async function parseErrorResponse(res: Response): Promise<{ message: string; details?: string }> {
  const contentType = res.headers.get('content-type') ?? '';
  try {
    if (contentType.includes('application/json')) {
      const data = (await res.json()) as Record<string, unknown>;
      const fieldErrors =
        data.fieldErrors && typeof data.fieldErrors === 'object'
          ? Object.entries(data.fieldErrors as Record<string, unknown>)
              .map(([k, v]) => `${k}: ${String(v)}`)
              .join(', ')
          : '';
      const baseMsg =
        (typeof data.message === 'string' && data.message) ||
        (typeof data.error === 'string' && data.error) ||
        (typeof data.detail === 'string' && data.detail) ||
        `Request failed with status ${res.status}`;
      const msg = fieldErrors && !baseMsg.includes(fieldErrors) ? `${baseMsg} (${fieldErrors})` : baseMsg;
      const details =
        typeof data.trace === 'string'
          ? undefined
          : JSON.stringify(data, null, 2);
      return { message: msg, details };
    }
    const text = (await res.text()).trim();
    if (text) {
      return { message: text.slice(0, 300), details: text };
    }
  } catch {
    // ignore parsing failure
  }
  return { message: `Request failed (${res.status} ${res.statusText})` };
}

function normalizeProfile(raw: Partial<MasterProfile>): MasterProfile {
  return {
    id: raw.id ?? null,
    fullName: raw.fullName ?? '',
    email: raw.email ?? '',
    phone: raw.phone ?? '',
    location: raw.location ?? '',
    linkedinUrl: raw.linkedinUrl ?? '',
    githubUrl: raw.githubUrl ?? '',
    professionalSummary: raw.professionalSummary ?? '',
    skills: Array.isArray(raw.skills) ? raw.skills.filter(Boolean) : [],
    experience: Array.isArray(raw.experience) ? raw.experience.filter(Boolean) : [],
    projects: Array.isArray(raw.projects) ? raw.projects.filter(Boolean) : [],
    education: Array.isArray(raw.education) ? raw.education.filter(Boolean) : [],
  };
}

function parseFilename(contentDisposition: string | null, resumeId: number | null): string {
  if (contentDisposition) {
    const match = contentDisposition.match(/filename\*?=(?:UTF-8''|")?([^";\n]+)/i);
    if (match?.[1]) {
      return decodeURIComponent(match[1].replace(/"/g, '').trim());
    }
  }
  return resumeId ? `tailored-resume-${resumeId}.pdf` : 'tailored-resume.pdf';
}

export async function getProfile(): Promise<MasterProfile> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/profile`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
  } catch (err) {
    throw new ApiError(
      'Cannot reach the backend server at http://localhost:8080. Make sure Spring Boot is running.',
      0,
      { isNetworkError: true, details: err instanceof Error ? err.message : undefined },
    );
  }

  if (!res.ok) {
    const { message, details } = await parseErrorResponse(res);
    throw new ApiError(message, res.status, { details });
  }

  const data = (await res.json()) as Partial<MasterProfile>;
  return normalizeProfile(data);
}

export async function saveProfile(profile: MasterProfile): Promise<MasterProfile> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(profile),
    });
  } catch (err) {
    throw new ApiError(
      'Cannot reach the backend server. Please verify Spring Boot is running on port 8080.',
      0,
      { isNetworkError: true, details: err instanceof Error ? err.message : undefined },
    );
  }

  if (!res.ok) {
    const { message, details } = await parseErrorResponse(res);
    throw new ApiError(message, res.status, { details });
  }

  const data = (await res.json()) as Partial<MasterProfile>;
  return normalizeProfile(data);
}

export async function generateResume(request: JobRequest): Promise<GenerateResumeResult> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/resumes/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/pdf, application/json',
      },
      body: JSON.stringify(request),
    });
  } catch (err) {
    throw new ApiError(
      'Network error while connecting to the backend. Ensure Spring Boot is running on port 8080.',
      0,
      { isNetworkError: true, details: err instanceof Error ? err.message : undefined },
    );
  }

  if (!res.ok) {
    const { message, details } = await parseErrorResponse(res);
    throw new ApiError(message, res.status, { details });
  }

  const contentType = res.headers.get('content-type') ?? '';
  if (contentType && !contentType.toLowerCase().includes('application/pdf')) {
    const { message, details } = await parseErrorResponse(res);
    throw new ApiError(message || 'Backend did not return a PDF document.', res.status, { details });
  }

  const rawId = res.headers.get('X-Resume-Id');
  const id = rawId && !Number.isNaN(Number(rawId)) ? Number(rawId) : null;
  const filename = parseFilename(res.headers.get('Content-Disposition'), id);
  const blob = await res.blob();
  const pdfBlob = blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' });
  const objectUrl = URL.createObjectURL(pdfBlob);

  return { id, filename, blob: pdfBlob, objectUrl };
}

export async function getResumeHistory(): Promise<GeneratedResume[]> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/resumes/history`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
  } catch (err) {
    throw new ApiError(
      'Cannot reach the backend server. Please verify Spring Boot is running on port 8080.',
      0,
      { isNetworkError: true, details: err instanceof Error ? err.message : undefined },
    );
  }

  if (!res.ok) {
    const { message, details } = await parseErrorResponse(res);
    throw new ApiError(message, res.status, { details });
  }

  const data = (await res.json()) as GeneratedResume[];
  return Array.isArray(data) ? data : [];
}

export function triggerPdfDownload(objectUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
