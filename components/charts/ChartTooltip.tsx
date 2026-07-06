'use client';

import type { ReactNode } from 'react';

/** Shared tooltip shell — dark surface, hairline ring, tabular values. */
export function TooltipShell({ title, rows }: { title: string; rows: ReactNode }) {
  return (
    <div className="rounded-lg border border-hairline bg-surface-2/95 px-3 py-2 shadow-glow backdrop-blur">
      <p className="mb-1 max-w-[220px] text-xs font-semibold text-ink-primary">{title}</p>
      <div className="space-y-0.5">{rows}</div>
    </div>
  );
}

export function TooltipRow({
  swatch,
  label,
  value,
}: {
  swatch?: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 text-[11px]">
      <span className="flex items-center gap-1.5 text-ink-secondary">
        {swatch && (
          <span className="h-2 w-2 rounded-[3px]" style={{ background: swatch }} aria-hidden />
        )}
        {label}
      </span>
      <span className="tabular-nums font-medium text-ink-primary">{value}</span>
    </div>
  );
}
