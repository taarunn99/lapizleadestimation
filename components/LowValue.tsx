import type { Category3Lead, ExcludedLead } from '@/lib/types';
import { aed, prettyDate } from '@/lib/format';

export default function LowValue({
  rows,
  excluded,
}: {
  rows: Category3Lead[];
  excluded: ExcludedLead[];
}) {
  return (
    <div className="space-y-6">
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((r, i) => (
          <li
            key={i}
            className="flex items-start justify-between gap-3 rounded-lg border border-hairline bg-surface-1 px-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink-primary">{r.customer}</p>
              {r.note && <p className="mt-0.5 line-clamp-2 text-xs text-ink-secondary">{r.note}</p>}
              <p className="mt-0.5 text-[11px] text-ink-muted">{prettyDate(r.date)}</p>
            </div>
            {typeof r.est_aed === 'number' && (
              <span className="shrink-0 tabular-nums text-sm font-medium text-ink-secondary">
                {aed(r.est_aed)}
              </span>
            )}
          </li>
        ))}
      </ul>

      {excluded.length > 0 && (
        <div className="rounded-lg border border-dashed border-hairline bg-surface-1/50 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Excluded · {excluded.length}
          </p>
          <p className="mb-2 mt-0.5 text-xs text-ink-muted">
            No customer reply / no inquiry content — no category per Tarun.
          </p>
          <ul className="space-y-1 text-xs text-ink-secondary">
            {excluded.map((e, i) => (
              <li key={i} className="flex flex-wrap items-center gap-x-2">
                <span className="text-ink-primary">{e.customer || e.phone}</span>
                <span className="text-ink-muted">— {e.reason}</span>
                {e.date && <span className="text-ink-muted">({prettyDate(e.date)})</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
