import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Code2, ListFilter, Plus, Trash2 } from 'lucide-react';
import { joinPipeFields, splitPipeFields } from '../../utils/parsers';
import { Button, inputBaseClass } from '../ui/Primitives';

export interface FieldSchema {
  label: string;
  placeholder: string;
  multiline?: boolean;
  span?: 1 | 2;
}

interface PipeEntryListProps {
  title: string;
  addLabel: string;
  emptyText: string;
  entries: string[];
  schema: FieldSchema[];
  onChange: (next: string[]) => void;
}

export const PipeEntryList: React.FC<PipeEntryListProps> = ({
  title,
  addLabel,
  emptyText,
  entries,
  schema,
  onChange,
}) => {
  const [rawMode, setRawMode] = useState(false);

  const addEntry = () => {
    const emptySerialized = schema.length === 4 ? ' |  |  | ' : ' |  | ';
    onChange([...entries, emptySerialized]);
  };

  const updateField = (entryIdx: number, fieldIdx: number, value: string) => {
    const parts = splitPipeFields(entries[entryIdx] ?? '', schema.length);
    parts[fieldIdx] = value;
    const next = [...entries];
    next[entryIdx] = joinPipeFields(parts);
    onChange(next);
  };

  const updateRaw = (entryIdx: number, value: string) => {
    const next = [...entries];
    next[entryIdx] = value;
    onChange(next);
  };

  const removeEntry = (entryIdx: number) => {
    onChange(entries.filter((_, idx) => idx !== entryIdx));
  };

  const moveEntry = (entryIdx: number, dir: -1 | 1) => {
    const target = entryIdx + dir;
    if (target < 0 || target >= entries.length) return;
    const next = [...entries];
    const [moved] = next.splice(entryIdx, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-ink-muted">
          {entries.length} {entries.length === 1 ? 'entry' : 'entries'} · Stored in pipe-delimited format for the backend
        </span>
        <div className="flex items-center gap-2">
          {entries.length > 0 && (
            <button
              type="button"
              onClick={() => setRawMode((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-hairline bg-surface-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary transition hover:text-ink cursor-pointer"
            >
              {rawMode ? <ListFilter className="h-3.5 w-3.5" /> : <Code2 className="h-3.5 w-3.5" />}
              {rawMode ? 'Structured' : 'Raw text'}
            </button>
          )}
          <Button type="button" variant="secondary" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addEntry}>
            {addLabel}
          </Button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-canvas/50 px-6 py-8 text-center">
          <p className="text-sm font-medium text-ink-secondary">{emptyText}</p>
          <p className="mt-1 text-xs text-ink-muted">Format: {schema.map((s) => s.label).join(' | ')}</p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={addEntry}
          >
            {addLabel}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry, idx) => {
            const parts = splitPipeFields(entry, schema.length);
            return (
              <div
                key={idx}
                className="rounded-xl border border-border-hairline bg-canvas/50 p-4 transition hover:border-border-strong"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-ink-muted uppercase">
                    {title} #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveEntry(idx, -1)}
                      className="rounded-md p-1 text-ink-muted transition hover:bg-white hover:text-ink disabled:opacity-30 cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === entries.length - 1}
                      onClick={() => moveEntry(idx, 1)}
                      className="rounded-md p-1 text-ink-muted transition hover:bg-white hover:text-ink disabled:opacity-30 cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEntry(idx)}
                      className="rounded-md p-1 text-ink-muted transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      aria-label="Remove entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {rawMode ? (
                  <textarea
                    rows={3}
                    value={entry}
                    onChange={(e) => updateRaw(idx, e.target.value)}
                    placeholder={schema.map((s) => s.label).join(' | ')}
                    className={`${inputBaseClass} font-mono text-xs`}
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {schema.map((field, fIdx) => (
                      <div key={field.label} className={field.span === 2 ? 'sm:col-span-2' : ''}>
                        <label className="mb-1 block text-[11px] font-semibold text-ink-secondary">
                          {field.label}
                        </label>
                        {field.multiline ? (
                          <textarea
                            rows={2}
                            value={parts[fIdx] ?? ''}
                            onChange={(e) => updateField(idx, fIdx, e.target.value)}
                            placeholder={field.placeholder}
                            className={`${inputBaseClass} resize-y`}
                          />
                        ) : (
                          <input
                            type="text"
                            value={parts[fIdx] ?? ''}
                            onChange={(e) => updateField(idx, fIdx, e.target.value)}
                            placeholder={field.placeholder}
                            className={inputBaseClass}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
