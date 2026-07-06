'use client';

import { useMemo, useState, Fragment } from 'react';
import type { Category1Lead } from '@/lib/types';
import { inferEmirate } from '@/lib/analytics';
import { aed, num, prettyDate } from '@/lib/format';
import { FlagChip } from './Chip';
import StatusBadge from './StatusBadge';

type SortKey = 'customer' | 'value_aed' | 'trader_price' | 'salesman' | 'status';
type Dir = 'asc' | 'desc';

const COLS: { key: SortKey | null; label: string; align?: 'right'; hideSm?: boolean }[] = [
  { key: 'customer', label: 'Customer / material' },
  { key: null, label: 'Qty', hideSm: true },
  { key: 'trader_price', label: 'Trader px', align: 'right', hideSm: true },
  { key: 'value_aed', label: 'Value (AED)', align: 'right' },
  { key: 'salesman', label: 'Salesman', hideSm: true },
  { key: 'status', label: 'Status' },
];

export default function DataTable({ rows }: { rows: Category1Lead[] }) {
  const [sortKey, setSortKey] = useState<SortKey>('value_aed');
  const [dir, setDir] = useState<Dir>('desc');
  const [open, setOpen] = useState<number | null>(null);

  const sorted = useMemo(() => {
    const copy = [...rows.map((r, i) => ({ r, i }))];
    copy.sort((a, b) => {
      let av: string | number;
      let bv: string | number;
      switch (sortKey) {
        case 'value_aed':
          av = a.r.value_aed || 0;
          bv = b.r.value_aed || 0;
          break;
        case 'trader_price':
          av = a.r.trader_price ?? -1;
          bv = b.r.trader_price ?? -1;
          break;
        case 'salesman':
          av = (a.r.salesman || '~').toLowerCase();
          bv = (b.r.salesman || '~').toLowerCase();
          break;
        case 'status':
          av = (a.r.status || 'open').toLowerCase();
          bv = (b.r.status || 'open').toLowerCase();
          break;
        default:
          av = a.r.customer.toLowerCase();
          bv = b.r.customer.toLowerCase();
      }
      if (av < bv) return dir === 'asc' ? -1 : 1;
      if (av > bv) return dir === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [rows, sortKey, dir]);

  const total = rows.reduce((s, r) => s + (r.value_aed || 0), 0);

  function toggleSort(key: SortKey | null) {
    if (!key) return;
    if (key === sortKey) setDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setDir(key === 'customer' || key === 'salesman' ? 'asc' : 'desc');
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-hairline bg-surface-1 shadow-card">
      <div className="scroll-x">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-hairline text-left">
              {COLS.map((c) => (
                <th
                  key={c.label}
                  className={[
                    'px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted',
                    c.align === 'right' ? 'text-right' : '',
                    c.hideSm ? 'hidden md:table-cell' : '',
                    c.key ? 'cursor-pointer select-none hover:text-ink-secondary' : '',
                  ].join(' ')}
                  onClick={() => toggleSort(c.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {c.label}
                    {c.key === sortKey && <span className="text-copper">{dir === 'asc' ? '↑' : '↓'}</span>}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ r, i }) => {
              const isOpen = open === i;
              const emirate = inferEmirate(r);
              const hasDetail = Boolean(r.context) || (r.flags && r.flags.length > 0);
              return (
                <Fragment key={i}>
                  <tr
                    className={[
                      'border-b border-hairline/60 transition-colors',
                      hasDetail ? 'cursor-pointer hover:bg-white/[0.02]' : '',
                      isOpen ? 'bg-white/[0.03]' : '',
                    ].join(' ')}
                    onClick={() => hasDetail && setOpen(isOpen ? null : i)}
                  >
                    <td className="px-3 py-2.5 align-top">
                      <div className="flex items-start gap-1.5">
                        {hasDetail && (
                          <span
                            className={`mt-0.5 text-ink-muted transition-transform ${isOpen ? 'rotate-90 text-copper' : ''}`}
                            aria-hidden
                          >
                            ▸
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-ink-primary">{r.customer}</p>
                          <p className="mt-0.5 line-clamp-2 text-xs text-ink-secondary">{r.item}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-1 md:hidden">
                            <span className="text-[11px] text-ink-muted">{r.salesman || '—'}</span>
                            <span className="text-ink-muted">·</span>
                            <span className="text-[11px] text-ink-muted">{emirate.emirate}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-3 py-2.5 align-top text-xs text-ink-secondary md:table-cell">
                      {r.qty || '—'}
                    </td>
                    <td className="hidden px-3 py-2.5 text-right align-top tabular-nums text-ink-secondary md:table-cell">
                      {typeof r.trader_price === 'number' ? num(r.trader_price, 2) : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-right align-top">
                      <span className="tabular-nums font-semibold text-ink-primary">
                        {aed(r.value_aed)}
                      </span>
                    </td>
                    <td className="hidden px-3 py-2.5 align-top text-xs text-ink-secondary md:table-cell">
                      {r.salesman ? r.salesman.split(/[(]/)[0].trim() : '—'}
                      <span className="mt-0.5 block text-ink-muted">{emirate.emirate}</span>
                    </td>
                    <td className="px-3 py-2.5 align-top">
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                  {isOpen && hasDetail && (
                    <tr className="border-b border-hairline bg-page/40">
                      <td colSpan={6} className="px-3 py-3 sm:px-10">
                        {r.flags && r.flags.length > 0 && (
                          <div className="mb-2 flex flex-wrap gap-1.5">
                            {r.flags.map((f) => (
                              <FlagChip key={f}>{f}</FlagChip>
                            ))}
                          </div>
                        )}
                        {r.context && (
                          <p className="text-sm leading-relaxed text-ink-secondary">
                            <span className="mr-1.5 text-[11px] font-semibold uppercase tracking-wider text-copper">
                              Context
                            </span>
                            {r.context}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-muted">
                          {r.phone && <span>☎ {r.phone}</span>}
                          {r.date && <span>{prettyDate(r.date)}</span>}
                          {r.qty && <span className="md:hidden">Qty: {r.qty}</span>}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-surface-2">
              <td className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                {rows.length} calculated leads
              </td>
              <td className="hidden md:table-cell" />
              <td className="hidden md:table-cell" />
              <td className="px-3 py-2.5 text-right">
                <span className="tabular-nums font-display text-base text-copper-hover">{aed(total)}</span>
              </td>
              <td className="hidden md:table-cell" />
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
