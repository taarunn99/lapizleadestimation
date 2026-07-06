import type { ReactNode } from 'react';

type Tone = 'neutral' | 'warn' | 'copper' | 'info';

const TONES: Record<Tone, string> = {
  neutral: 'border-hairline bg-white/[0.04] text-ink-secondary',
  warn: 'border-warn/30 bg-warn/10 text-warn',
  copper: 'border-copper/30 bg-copper-soft text-copper-hover',
  info: 'border-series-2/30 bg-series-2/10 text-series-2',
};

export function Chip({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-tight ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** Flag chip — always warn-toned with a ⚑ glyph, for data-quality flags. */
export function FlagChip({ children }: { children: ReactNode }) {
  return (
    <Chip tone="warn">
      <span aria-hidden>⚑</span>
      {children}
    </Chip>
  );
}
