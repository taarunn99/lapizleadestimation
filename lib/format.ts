// Formatting helpers — AED-first, terse, tabular-friendly.

const AED = new Intl.NumberFormat('en-AE', {
  maximumFractionDigits: 0,
});

/** 138093.75 → "138,094" */
export function num(n: number, dp = 0): string {
  return new Intl.NumberFormat('en-AE', {
    minimumFractionDigits: dp,
    maximumFractionDigits: dp,
  }).format(n);
}

/** 138093.75 → "AED 138,094" */
export function aed(n: number): string {
  return `AED ${AED.format(Math.round(n))}`;
}

/** Compact for axes / dense chips: 138093 → "138.1K", 1_200_000 → "1.2M" */
export function aedCompact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `AED ${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `AED ${(n / 1_000).toFixed(n >= 100_000 ? 0 : 1)}K`;
  return `AED ${AED.format(Math.round(n))}`;
}

export function compact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return `${Math.round(n)}`;
}

/** 0.128 → "12.8%" (input is a ratio). pct(12.8, true) for already-percent. */
export function pct(v: number, alreadyPercent = false, dp = 1): string {
  const p = alreadyPercent ? v : v * 100;
  return `${p.toFixed(dp)}%`;
}

/** "60.3×" pipeline multiple */
export function multiple(n: number, dp = 1): string {
  return `${n.toFixed(dp)}×`;
}

/** "2026-06-06" → "6 Jun 2026" */
export function prettyDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Period → "6 Jun – 6 Jul 2026" */
export function prettyRange(from: string, to: string): string {
  const f = new Date(from + 'T00:00:00');
  const t = new Date(to + 'T00:00:00');
  if (Number.isNaN(f.getTime()) || Number.isNaN(t.getTime())) return `${from} – ${to}`;
  const sameYear = f.getFullYear() === t.getFullYear();
  const fOpts: Intl.DateTimeFormatOptions = sameYear
    ? { day: 'numeric', month: 'short' }
    : { day: 'numeric', month: 'short', year: 'numeric' };
  return `${f.toLocaleDateString('en-GB', fOpts)} – ${t.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })}`;
}
