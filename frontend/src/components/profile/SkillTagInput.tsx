import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface SkillTagInputProps {
  skills: string[];
  onChange: (next: string[]) => void;
}

const SUGGESTED_SKILLS = ['Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'REST APIs', 'React', 'TypeScript', 'Git'];

export const SkillTagInput: React.FC<SkillTagInputProps> = ({ skills, onChange }) => {
  const [draft, setDraft] = useState('');

  const addSkillsFromText = (raw: string) => {
    const incoming = raw
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;

    const existingLower = new Set(skills.map((s) => s.toLowerCase()));
    const uniqueNew = incoming.filter((s) => {
      const key = s.toLowerCase();
      if (existingLower.has(key)) return false;
      existingLower.add(key);
      return true;
    });

    if (uniqueNew.length > 0) {
      onChange([...skills, ...uniqueNew]);
    }
    setDraft('');
  };

  const removeSkill = (index: number) => {
    onChange(skills.filter((_, idx) => idx !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkillsFromText(draft);
    } else if (e.key === 'Backspace' && draft === '' && skills.length > 0) {
      removeSkill(skills.length - 1);
    }
  };

  const unusedSuggestions = SUGGESTED_SKILLS.filter(
    (s) => !skills.some((existing) => existing.toLowerCase() === s.toLowerCase()),
  );

  return (
    <div className="space-y-3">
      <div className="flex min-h-[48px] flex-wrap items-center gap-2 rounded-xl border border-border-strong bg-white p-2.5 focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/15 transition">
        {skills.map((skill, idx) => (
          <span
            key={`${skill}-${idx}`}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-ink"
          >
            {skill}
            <button
              type="button"
              onClick={() => removeSkill(idx)}
              className="rounded-full p-0.5 text-brand-ink/70 transition hover:bg-emerald-200/70 hover:text-brand-ink cursor-pointer"
              aria-label={`Remove ${skill}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (draft.trim()) addSkillsFromText(draft);
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData('text');
            if (text.includes(',') || text.includes('\n')) {
              e.preventDefault();
              addSkillsFromText(text);
            }
          }}
          placeholder={skills.length === 0 ? 'Type a skill and press Enter (or paste comma-separated list)…' : 'Add another skill…'}
          className="min-w-[200px] flex-1 bg-transparent px-1.5 py-1 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none"
        />
        {draft.trim() && (
          <button
            type="button"
            onClick={() => addSkillsFromText(draft)}
            className="inline-flex items-center gap-1 rounded-lg bg-brand px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-hover cursor-pointer"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        )}
      </div>

      {unusedSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-ink-muted">Quick add:</span>
          {unusedSuggestions.slice(0, 6).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChange([...skills, s])}
              className="rounded-full border border-border-hairline bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary transition hover:border-brand/40 hover:bg-brand-soft hover:text-brand-ink cursor-pointer"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
