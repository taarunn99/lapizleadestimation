'use client';

import type { Snapshot } from '@/lib/types';
import { prettyRange } from '@/lib/format';

interface MonthSelectorProps {
  snapshots: Snapshot[];
  activeSlug: string;
  onChange: (slug: string) => void;
}

export default function MonthSelector({ snapshots, activeSlug, onChange }: MonthSelectorProps) {
  if (snapshots.length <= 1) {
    const s = snapshots[0];
    return (
      <div className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface-1 px-3 py-1.5 text-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-copper" aria-hidden />
        <span className="font-medium text-ink-primary">{s?.period.label}</span>
        {s && (
          <span className="text-ink-muted">· {prettyRange(s.period.from, s.period.to)}</span>
        )}
      </div>
    );
  }

  return (
    <label className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface-1 px-3 py-1.5">
      <span className="text-[11px] uppercase tracking-wider text-ink-muted">Period</span>
      <select
        value={activeSlug}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-sm font-medium text-ink-primary outline-none"
      >
        {[...snapshots].reverse().map((s) => (
          <option key={s._slug} value={s._slug} className="bg-surface-2 text-ink-primary">
            {s.period.label} · {prettyRange(s.period.from, s.period.to)}
          </option>
        ))}
      </select>
    </label>
  );
}
