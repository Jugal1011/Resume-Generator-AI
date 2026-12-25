import React, { useEffect, useState } from 'react';
import { Check, Copy, Upload } from 'lucide-react';
import type { MasterProfile } from '../../types/api';
import { Button, Modal, inputBaseClass } from '../ui/Primitives';

interface JsonModalProps {
  open: boolean;
  profile: MasterProfile;
  onClose: () => void;
  onApply: (imported: MasterProfile) => void;
}

export const JsonModal: React.FC<JsonModalProps> = ({ open, profile, onClose, onApply }) => {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setText(JSON.stringify(profile, null, 2));
      setError(null);
      setCopied(false);
    }
  }, [open, profile]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(text) as Partial<MasterProfile>;
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('JSON must be an object matching MasterProfile.');
      }
      onApply({
        id: profile.id ?? parsed.id ?? null,
        fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
        email: typeof parsed.email === 'string' ? parsed.email : '',
        phone: typeof parsed.phone === 'string' ? parsed.phone : '',
        location: typeof parsed.location === 'string' ? parsed.location : '',
        linkedinUrl: typeof parsed.linkedinUrl === 'string' ? parsed.linkedinUrl : '',
        githubUrl: typeof parsed.githubUrl === 'string' ? parsed.githubUrl : '',
        professionalSummary: typeof parsed.professionalSummary === 'string' ? parsed.professionalSummary : '',
        skills: Array.isArray(parsed.skills) ? parsed.skills.map(String) : [],
        experience: Array.isArray(parsed.experience) ? parsed.experience.map(String) : [],
        projects: Array.isArray(parsed.projects) ? parsed.projects.map(String) : [],
        education: Array.isArray(parsed.education) ? parsed.education.map(String) : [],
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON payload.');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import / Export Profile JSON"
      subtitle="Paste a MasterProfile JSON object compatible with PUT /api/profile, or copy your current profile as a backup."
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        <textarea
          rows={15}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          className={`${inputBaseClass} font-mono text-xs leading-relaxed`}
          spellCheck={false}
        />
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={copied ? <Check className="h-3.5 w-3.5 text-brand" /> : <Copy className="h-3.5 w-3.5" />}
            onClick={handleCopy}
          >
            {copied ? 'Copied!' : 'Copy JSON'}
          </Button>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" size="sm" leftIcon={<Upload className="h-3.5 w-3.5" />} onClick={handleImport}>
              Apply to Editor
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
