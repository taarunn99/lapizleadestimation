import type { Category2Lead } from '@/lib/types';
import { aed, prettyDate } from '@/lib/format';
import { Chip } from './Chip';

export default function BigBids({ bids }: { bids: Category2Lead[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {bids.map((b, i) => {
        const quantified = typeof b.potential_aed === 'number';
        return (
          <article
            key={i}
            className="animate-fade-up flex flex-col rounded-xl border border-hairline bg-surface-1 p-4 shadow-card sm:p-5"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <header className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-medium leading-snug text-ink-primary">{b.customer}</h3>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-ink-muted">
                  {b.date && <span>{prettyDate(b.date)}</span>}
                  {b.salesman && (
                    <>
                      <span>·</span>
                      <span>{b.salesman}</span>
                    </>
                  )}
                  {b.emirate && (
                    <>
                      <span>·</span>
                      <span>{b.emirate}</span>
                    </>
                  )}
                </p>
              </div>
              <div className="shrink-0 text-right">
                {quantified ? (
                  <>
                    <p className="font-display text-lg tabular-nums leading-none text-copper-hover">
                      {aed(b.potential_aed as number)}
                    </p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-wider text-ink-muted">
                      est. potential
                    </p>
                  </>
                ) : (
                  <Chip tone="info">unquantified</Chip>
                )}
              </div>
            </header>

            <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-secondary">{b.project}</p>

            {b.materials && b.materials.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {b.materials.map((m) => (
                  <Chip key={m} tone="neutral">
                    {m}
                  </Chip>
                ))}
              </div>
            )}

            <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-hairline/60 pt-3 text-[11px] text-ink-muted">
              {b.proposal && (
                <span>
                  <span className="text-copper">Proposal:</span> {b.proposal}
                </span>
              )}
              {b.split && <span>{b.split}</span>}
              {b.status && <span className="text-ink-secondary">{b.status}</span>}
            </footer>
          </article>
        );
      })}
    </div>
  );
}
