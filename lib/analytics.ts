import type {
  Snapshot,
  Category1Lead,
  Category2Lead,
  BaseLead,
} from './types';

// ─────────────────────────────────────────────────────────────────────────────
// Pure analytics. No side effects, no I/O — safe on server or client.
// All money is AED at trader price (see PROCESS.md pricing rules).
// ─────────────────────────────────────────────────────────────────────────────

// Chart series palette — validated (dataviz skill) on dark surface #141416.
export const SERIES = {
  copper: '#BE7F3E',
  blue: '#3987e5',
  teal: '#199e70',
  violet: '#9085e9',
  magenta: '#d55181',
  lightblue: '#5b9bd1',
} as const;

/** Sum of Category-1 calculated values (the pipeline number). */
export function cat1Total(s: Snapshot): number {
  return s.category1_calculated.reduce((sum, l) => sum + (l.value_aed || 0), 0);
}

/** Named Cat-2 potential (only bids with a numeric potential_aed). */
export function cat2NamedPotential(s: Snapshot): number {
  return s.category2_big_bids.reduce(
    (sum, b) => sum + (typeof b.potential_aed === 'number' ? b.potential_aed : 0),
    0,
  );
}

/** Optional estimated Cat-3 value (most rows have none). */
export function cat3Estimated(s: Snapshot): number {
  return s.category3_low_value.reduce((sum, l) => sum + (l.est_aed || 0), 0);
}

export function leadsTotal(s: Snapshot): number {
  if (typeof s.summary?.leads_total === 'number') return s.summary.leads_total;
  return (
    s.category1_calculated.length +
    s.category2_big_bids.length +
    s.category3_low_value.length +
    (s.excluded?.length || 0)
  );
}

// ── Category split (for the donut) ───────────────────────────────────────────

export interface SplitDatum {
  name: string;
  value: number;
  count: number;
  color: string;
}

export function categorySplit(s: Snapshot): SplitDatum[] {
  return [
    {
      name: 'Cat 1 · Calculated',
      value: Math.round(cat1Total(s)),
      count: s.category1_calculated.length,
      color: SERIES.copper,
    },
    {
      name: 'Cat 2 · Big bids (named)',
      value: Math.round(cat2NamedPotential(s)),
      count: s.category2_big_bids.length,
      color: SERIES.blue,
    },
    {
      name: 'Cat 3 · Low value (est.)',
      value: Math.round(cat3Estimated(s)),
      count: s.category3_low_value.length,
      color: SERIES.teal,
    },
  ];
}

// ── Emirate inference (annotated as derived where not explicit) ───────────────

const EMIRATE_KEYS: Array<[RegExp, string]> = [
  [/\bumm al quwain\b|\buaq\b/i, 'Umm Al Quwain'],
  [/\bras al khaimah\b|\brak\b/i, 'Ras Al Khaimah'],
  [/\babu dhabi\b|\bauh\b/i, 'Abu Dhabi'],
  [/\bsharjah\b|\bshj\b/i, 'Sharjah'],
  [/\bajman\b/i, 'Ajman'],
  [/\bfujairah\b/i, 'Fujairah'],
  [/\bdubai\b/i, 'Dubai'],
];

/** Emirate from explicit field, else inferred from customer/salesman tokens. */
export function inferEmirate(lead: Category1Lead): { emirate: string; inferred: boolean } {
  if (lead.emirate) {
    const clean = lead.emirate.replace(/\s*\(.*?\)\s*/g, '').trim();
    return { emirate: clean || 'Unspecified', inferred: false };
  }
  const haystack = `${lead.customer || ''} ${lead.salesman || ''}`;
  for (const [re, name] of EMIRATE_KEYS) {
    if (re.test(haystack)) return { emirate: name, inferred: true };
  }
  return { emirate: 'Unspecified', inferred: true };
}

// ── Salesman normalisation (strip parentheticals / co-assignees) ──────────────

const KNOWN_SALESMEN = [
  'Rafi', 'Gulam', 'Alim', 'Zeeshan', 'Mayur', 'Adnan', 'Ahmed Adel',
  'Mudassir', 'Saeed', 'Rehan', 'Vanessa', 'Abeera', 'Salim',
];

export function normalizeSalesman(raw?: string): string {
  if (!raw) return 'Unassigned';
  const lower = raw.toLowerCase();
  for (const name of KNOWN_SALESMEN) {
    if (lower.includes(name.toLowerCase())) return name;
  }
  const token = raw.split(/[(+,]/)[0].trim();
  return token || 'Unassigned';
}

export interface BarDatum {
  name: string;
  value: number;
  count: number;
  inferred?: boolean;
}

export function pipelineByEmirate(s: Snapshot): BarDatum[] {
  const map = new Map<string, { value: number; count: number; inferred: boolean }>();
  for (const lead of s.category1_calculated) {
    const { emirate, inferred } = inferEmirate(lead);
    const cur = map.get(emirate) || { value: 0, count: 0, inferred: false };
    cur.value += lead.value_aed || 0;
    cur.count += 1;
    cur.inferred = cur.inferred || inferred;
    map.set(emirate, cur);
  }
  return [...map.entries()]
    .map(([name, v]) => ({ name, value: Math.round(v.value), count: v.count, inferred: v.inferred }))
    .sort((a, b) => b.value - a.value);
}

export function pipelineBySalesman(s: Snapshot): BarDatum[] {
  const map = new Map<string, { value: number; count: number }>();
  for (const lead of s.category1_calculated) {
    const name = normalizeSalesman(lead.salesman);
    const cur = map.get(name) || { value: 0, count: 0 };
    cur.value += lead.value_aed || 0;
    cur.count += 1;
    map.set(name, cur);
  }
  return [...map.entries()]
    .map(([name, v]) => ({ name, value: Math.round(v.value), count: v.count }))
    .sort((a, b) => b.value - a.value);
}

// ── Ad attribution (template-opener heuristic, see PROCESS.md) ────────────────

export interface AdSplit {
  tracked: boolean;
  adCount: number;
  organicCount: number;
  adPipeline: number;
  organicPipeline: number;
  adShare: number; // pipeline share 0..1
}

export function adSplit(s: Snapshot): AdSplit {
  const all: BaseLead[] = [
    ...s.category1_calculated,
    ...s.category2_big_bids,
    ...s.category3_low_value,
  ];
  const flagged = all.filter((l) => typeof l.ad_sourced === 'boolean');
  if (flagged.length === 0) {
    return {
      tracked: false,
      adCount: 0,
      organicCount: 0,
      adPipeline: 0,
      organicPipeline: 0,
      adShare: 0,
    };
  }
  let adCount = 0;
  let organicCount = 0;
  let adPipeline = 0;
  let organicPipeline = 0;
  for (const lead of s.category1_calculated) {
    if (lead.ad_sourced === true) adPipeline += lead.value_aed || 0;
    else if (lead.ad_sourced === false) organicPipeline += lead.value_aed || 0;
  }
  for (const lead of flagged) {
    if (lead.ad_sourced) adCount += 1;
    else organicCount += 1;
  }
  const total = adPipeline + organicPipeline;
  return {
    tracked: true,
    adCount,
    organicCount,
    adPipeline: Math.round(adPipeline),
    organicPipeline: Math.round(organicPipeline),
    adShare: total > 0 ? adPipeline / total : 0,
  };
}

// ── ROI model ────────────────────────────────────────────────────────────────

export interface RoiInputs {
  budget: number; // monthly ad spend AED
  margin: number; // blended gross margin ratio (0..1)
  conversion: number; // slider ratio (0..1)
}

export interface RoiMetrics {
  cpl: number;
  pipelineRoas: number; // = pipeline per dirham
  pipelinePerDirham: number;
  breakeven: number; // conversion ratio to break even
  bookedRevenue: number; // at slider conversion
  grossProfit: number; // at slider conversion
  roi: number; // at slider conversion, ratio
  netProfit: number; // GP - budget at slider
}

export function roiMetrics(pipeline: number, leads: number, inp: RoiInputs): RoiMetrics {
  const cpl = leads > 0 ? inp.budget / leads : 0;
  const perDirham = inp.budget > 0 ? pipeline / inp.budget : 0;
  const breakeven = pipeline * inp.margin > 0 ? inp.budget / (pipeline * inp.margin) : 0;
  const booked = pipeline * inp.conversion;
  const gp = booked * inp.margin;
  const net = gp - inp.budget;
  return {
    cpl,
    pipelineRoas: perDirham,
    pipelinePerDirham: perDirham,
    breakeven,
    bookedRevenue: booked,
    grossProfit: gp,
    roi: inp.budget > 0 ? net / inp.budget : 0,
    netProfit: net,
  };
}

export interface ScenarioRow {
  rate: number;
  booked: number;
  grossProfit: number;
  netProfit: number;
  roi: number;
}

export function scenarioTable(
  pipeline: number,
  margin: number,
  budget: number,
  rates: number[] = [0.1, 0.15, 0.2, 0.25, 0.3],
): ScenarioRow[] {
  return rates.map((rate) => {
    const booked = pipeline * rate;
    const gp = booked * margin;
    const net = gp - budget;
    return {
      rate,
      booked,
      grossProfit: gp,
      netProfit: net,
      roi: budget > 0 ? net / budget : 0,
    };
  });
}

// ── Scale-decision (2×/3× at efficiency) ─────────────────────────────────────

export interface ScaleProjection {
  multiplier: number;
  budget: number;
  leads: number;
  pipeline: number;
  cpl: number;
  perDirham: number;
  eligible: boolean;
}

export const SCALE_RULE = { maxCpl: 150, minPerDirham: 30 };

export function scaleProjections(
  pipeline: number,
  leads: number,
  budget: number,
  efficiency = 0.75,
  multipliers: number[] = [2, 3],
): ScaleProjection[] {
  return multipliers.map((m) => {
    const projBudget = budget * m;
    const projLeads = leads * m * efficiency;
    const projPipeline = pipeline * m * efficiency;
    const cpl = projLeads > 0 ? projBudget / projLeads : 0;
    const perDirham = projBudget > 0 ? projPipeline / projBudget : 0;
    return {
      multiplier: m,
      budget: projBudget,
      leads: projLeads,
      pipeline: projPipeline,
      cpl,
      perDirham,
      eligible: cpl <= SCALE_RULE.maxCpl && perDirham >= SCALE_RULE.minPerDirham,
    };
  });
}

// ── Month-over-month trend ────────────────────────────────────────────────────

export interface TrendPoint {
  slug: string;
  label: string;
  from: string;
  pipeline: number;
  leads: number;
  cat2Named: number;
}

export function trendSeries(snapshots: Snapshot[]): TrendPoint[] {
  return snapshots.map((s) => ({
    slug: s._slug || s.period.from,
    label: s.period.label,
    from: s.period.from,
    pipeline: Math.round(cat1Total(s)),
    leads: leadsTotal(s),
    cat2Named: Math.round(cat2NamedPotential(s)),
  }));
}

export interface Delta {
  abs: number;
  pct: number | null; // null when prior is 0
  direction: 'up' | 'down' | 'flat';
}

export function delta(current: number, prior: number): Delta {
  const abs = current - prior;
  const direction = abs > 0 ? 'up' : abs < 0 ? 'down' : 'flat';
  return { abs, pct: prior !== 0 ? abs / prior : null, direction };
}
