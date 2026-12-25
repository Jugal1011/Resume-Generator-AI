export interface MasterProfile {
  id?: number | null;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  professionalSummary: string;
  skills: string[];
  experience: string[];
  projects: string[];
  education: string[];
}

export interface JobRequest {
  companyName: string;
  jobTitle: string;
  jobDescription: string;
}

export interface TailoredResume {
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  professionalTitle?: string;
  professionalSummary?: string;
  technicalSkills?: string[];
  experience?: string[];
  projects?: string[];
  education?: string[];
  certifications?: string[];
}

export interface GeneratedResume {
  id: number;
  companyName: string | null;
  jobTitle: string;
  jobDescription: string;
  resumeJson: string;
  createdAt: string;
}

export interface GenerateResumeResult {
  id: number | null;
  filename: string;
  blob: Blob;
  objectUrl: string;
}

export type BackendStatus = 'connecting' | 'ready' | 'needs-profile' | 'offline';

export type NavTab = 'dashboard' | 'generate' | 'profile' | 'history';
