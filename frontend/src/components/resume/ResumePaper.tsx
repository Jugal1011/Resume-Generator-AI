import React from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import type { TailoredResume } from '../../types/api';
import { safeUrl, splitPipeFields } from '../../utils/parsers';

interface ResumePaperProps {
  resume: TailoredResume;
  printable?: boolean;
}

const SectionHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="mb-2 border-b border-slate-300 pb-1 font-display text-[11px] font-bold tracking-[0.14em] text-slate-900 uppercase">
    {children}
  </h3>
);

const StructuredEntry: React.FC<{ raw: string; partCount: 3 | 4 }> = ({ raw, partCount }) => {
  const parts = splitPipeFields(raw, partCount);
  const hasPipes = raw.includes('|');

  if (!hasPipes) {
    return <p className="text-[12.5px] leading-relaxed text-slate-700">{raw}</p>;
  }

  if (partCount === 4) {
    const [primary, secondary, dates, details] = parts;
    return (
      <div className="space-y-0.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <div className="text-[13px] font-semibold text-slate-900">
            {primary}
            {secondary && <span className="font-normal text-slate-600"> — {secondary}</span>}
          </div>
          {dates && <span className="font-mono text-[11px] text-slate-500">{dates}</span>}
        </div>
        {details && <p className="text-[12.5px] leading-relaxed text-slate-700">{details}</p>}
      </div>
    );
  }

  const [primary, secondary, details] = parts;
  return (
    <div className="space-y-0.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <div className="text-[13px] font-semibold text-slate-900">{primary}</div>
        {secondary && <span className="font-mono text-[11px] text-slate-500">{secondary}</span>}
      </div>
      {details && <p className="text-[12.5px] leading-relaxed text-slate-700">{details}</p>}
    </div>
  );
};

export const ResumePaper: React.FC<ResumePaperProps> = ({ resume, printable = false }) => {
  const linkedin = safeUrl(resume.linkedinUrl);
  const github = safeUrl(resume.githubUrl);

  return (
    <article
      id={printable ? 'printable-resume' : undefined}
      className="paper-sheet mx-auto w-full max-w-[794px] rounded-lg bg-white px-7 py-9 text-slate-900 sm:px-11 sm:py-11"
    >
      {/* Header */}
      <header className="border-b-2 border-slate-900 pb-4">
        <h2 className="font-serif text-[26px] font-bold tracking-tight text-slate-950 sm:text-[30px]">
          {resume.fullName || 'Unnamed Candidate'}
        </h2>
        {resume.professionalTitle && (
          <p className="mt-0.5 font-display text-sm font-semibold tracking-wide text-brand">
            {resume.professionalTitle}
          </p>
        )}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-slate-600">
          {resume.email && (
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3 w-3 text-slate-400" />
              {resume.email}
            </span>
          )}
          {resume.phone && (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3 w-3 text-slate-400" />
              {resume.phone}
            </span>
          )}
          {resume.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3 w-3 text-slate-400" />
              {resume.location}
            </span>
          )}
          {linkedin && (
            <a
              href={linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 underline decoration-slate-300 underline-offset-2 hover:text-brand"
            >
              <Globe className="h-3 w-3 text-slate-400" />
              LinkedIn
            </a>
          )}
          {github && (
            <a
              href={github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 underline decoration-slate-300 underline-offset-2 hover:text-brand"
            >
              <Globe className="h-3 w-3 text-slate-400" />
              GitHub
            </a>
          )}
        </div>
      </header>

      {/* Body sections */}
      <div className="mt-5 space-y-5">
        {resume.professionalSummary && (
          <section>
            <SectionHeading>Professional Summary</SectionHeading>
            <p className="text-[12.5px] leading-[1.65] text-slate-700">{resume.professionalSummary}</p>
          </section>
        )}

        {resume.technicalSkills && resume.technicalSkills.length > 0 && (
          <section>
            <SectionHeading>Technical Skills</SectionHeading>
            <div className="flex flex-wrap gap-1.5">
              {resume.technicalSkills.map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11.5px] font-medium text-slate-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {resume.experience && resume.experience.length > 0 && (
          <section>
            <SectionHeading>Experience</SectionHeading>
            <div className="space-y-3">
              {resume.experience.map((item, idx) => (
                <StructuredEntry key={idx} raw={item} partCount={4} />
              ))}
            </div>
          </section>
        )}

        {resume.projects && resume.projects.length > 0 && (
          <section>
            <SectionHeading>Projects</SectionHeading>
            <div className="space-y-3">
              {resume.projects.map((item, idx) => (
                <StructuredEntry key={idx} raw={item} partCount={3} />
              ))}
            </div>
          </section>
        )}

        {resume.education && resume.education.length > 0 && (
          <section>
            <SectionHeading>Education</SectionHeading>
            <div className="space-y-2">
              {resume.education.map((item, idx) => (
                <StructuredEntry key={idx} raw={item} partCount={3} />
              ))}
            </div>
          </section>
        )}

        {resume.certifications && resume.certifications.length > 0 && (
          <section>
            <SectionHeading>Certifications</SectionHeading>
            <p className="text-[12.5px] leading-relaxed text-slate-700">
              {resume.certifications.join(' • ')}
            </p>
          </section>
        )}
      </div>
    </article>
  );
};
