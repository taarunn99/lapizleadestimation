import type { ReactNode } from 'react';

interface SectionProps {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
}

export default function Section({ id, eyebrow, title, subtitle, right, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-24 py-8 sm:py-10">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && (
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-copper">
              {eyebrow}
            </p>
          )}
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink-primary sm:text-2xl">
            {title}
          </h2>
          {subtitle && <div className="mt-1.5 max-w-2xl text-sm text-ink-secondary">{subtitle}</div>}
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
      {children}
    </section>
  );
}

/** A framed panel used across sections. */
export function Panel({
  children,
  className = '',
  title,
  subtitle,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: ReactNode;
}) {
  return (
    <div className={`rounded-xl border border-hairline bg-surface-1 p-4 shadow-card sm:p-5 ${className}`}>
      {title && (
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-ink-primary">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}
