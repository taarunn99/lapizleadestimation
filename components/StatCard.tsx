'use client';

import CountUp from './CountUp';
import type { Delta } from '@/lib/analytics';
import { pct } from '@/lib/format';

interface StatCardProps {
  label: string;
  value: number;
  format: (n: number) => string;
  hint?: string;
  accent?: boolean;
  delta?: Delta | null;
  index?: number;
}

export default function StatCard({
  label,
  value,
  format,
  hint,
  accent = false,
  delta = null,
  index = 0,
}: StatCardProps) {
  return (
    <div
      className={[
        'group relative overflow-hidden rounded-xl border p-4 sm:p-5 shadow-card',
        'animate-fade-up',
        accent
          ? 'border-copper/40 bg-gradient-to-br from-copper-soft to-surface-1'
          : 'border-hairline bg-surface-1',
      ].join(' ')}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {accent && (
        <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-copper/20 blur-2xl" />
      )}
      <div className="relative">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
          {label}
        </p>
        <p
          className={[
            'mt-2 font-display tabular-nums leading-none',
            'text-2xl sm:text-[28px]',
            accent ? 'text-copper-hover' : 'text-ink-primary',
          ].join(' ')}
        >
          <CountUp value={value} format={format} />
        </p>
        <div className="mt-2 flex items-center gap-2">
          {delta && (
            <span
              className={[
                'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
                delta.direction === 'up'
                  ? 'bg-open/15 text-open'
                  : delta.direction === 'down'
                    ? 'bg-lost/15 text-lost'
                    : 'bg-white/5 text-ink-muted',
              ].join(' ')}
            >
              {delta.direction === 'up' ? '▲' : delta.direction === 'down' ? '▼' : '—'}
              {delta.pct !== null ? pct(Math.abs(delta.pct)) : 'new'}
            </span>
          )}
          {hint && <p className="text-[11px] leading-tight text-ink-muted">{hint}</p>}
        </div>
      </div>
    </div>
  );
}
