'use client';

import type { AdSplit as AdSplitData } from '@/lib/analytics';
import { SERIES } from '@/lib/analytics';
import { aed, pct } from '@/lib/format';

/**
 * Ad-vs-organic pipeline split. When the snapshot carries no `ad_sourced`
 * flags (seed month), we show the playbook estimate (~50%) rather than a fake
 * measurement — clearly labelled as an estimate.
 */
export default function AdSplit({
  data,
  assumedShare = 0.5,
}: {
  data: AdSplitData;
  assumedShare?: number;
}) {
  const share = data.tracked ? data.adShare : assumedShare;
  const adPct = Math.round(share * 100);
  const orgPct = 100 - adPct;

  return (
    <div>
      <div className="flex h-9 w-full overflow-hidden rounded-lg" role="img" aria-label={`Ad ${adPct}%, organic ${orgPct}%`}>
        <div
          className="flex items-center justify-start pl-2.5 text-[11px] font-semibold text-page transition-all"
          style={{ width: `${adPct}%`, background: SERIES.copper, minWidth: 44 }}
        >
          Ad {adPct}%
        </div>
        <div
          className="flex items-center justify-end pr-2.5 text-[11px] font-semibold text-ink-primary"
          style={{ width: `${orgPct}%`, background: 'rgba(255,255,255,0.08)' }}
        >
          {orgPct}% Organic
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-hairline bg-surface-2 p-3">
          <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <span className="h-2 w-2 rounded-[3px]" style={{ background: SERIES.copper }} aria-hidden />
            Ad-attributed
          </p>
          <p className="mt-1 font-display text-lg tabular-nums text-copper-hover">
            {data.tracked ? aed(data.adPipeline) : `~${pct(assumedShare)}`}
          </p>
          <p className="text-[11px] text-ink-muted">
            {data.tracked ? `${data.adCount} leads` : 'estimate — not yet tracked'}
          </p>
        </div>
        <div className="rounded-lg border border-hairline bg-surface-2 p-3">
          <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <span className="h-2 w-2 rounded-[3px] bg-white/20" aria-hidden />
            Organic
          </p>
          <p className="mt-1 font-display text-lg tabular-nums text-ink-primary">
            {data.tracked ? aed(data.organicPipeline) : `~${pct(1 - assumedShare)}`}
          </p>
          <p className="text-[11px] text-ink-muted">
            {data.tracked ? `${data.organicCount} leads` : 'estimate — not yet tracked'}
          </p>
        </div>
      </div>

      {!data.tracked && (
        <p className="mt-3 text-[11px] leading-snug text-ink-muted">
          No <code className="text-ink-secondary">ad_sourced</code> flags in this snapshot. Split
          shown is the playbook heuristic (~50% of Jun–Jul leads open with a click-to-WhatsApp
          template). Wire the template-opener detection to replace this with a measured value.
        </p>
      )}
    </div>
  );
}
