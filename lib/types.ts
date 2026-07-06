// ─────────────────────────────────────────────────────────────────────────────
// Snapshot schema — canonical shape derived from the seed JSON in /data.
// Optional fields (ad_sourced, crm_lead_id, closed_value_aed) are *tolerated*:
// the loader and UI must never assume they are present. See PROCESS.md.
// ─────────────────────────────────────────────────────────────────────────────

export type LeadStatus = 'open' | 'closed' | 'lost';

/** Fields shared by every lead across categories. */
export interface BaseLead {
  customer: string;
  phone?: string;
  date?: string;
  emirate?: string;
  salesman?: string;
  /** Free-text nuance — nuance matters more than the number (Tarun's rule). */
  context?: string;
  /** ⚑ chips: "trader price not set", "coverage-based estimate", etc. */
  flags?: string[];
  // Phase-2 optional fields — code must tolerate their absence.
  ad_sourced?: boolean;
  crm_lead_id?: string;
  closed_value_aed?: number;
}

/** Category 1 — Calculated. Value = qty × trader price (or flagged fallback). */
export interface Category1Lead extends BaseLead {
  item: string;
  qty?: string;
  trader_price?: number;
  value_aed: number;
  status?: LeadStatus;
}

/** Category 2 — Big bids. Large but often unquantifiable; keep FULL context. */
export interface Category2Lead extends BaseLead {
  project: string;
  proposal?: string;
  materials?: string[];
  split?: string;
  potential_aed?: number | null;
  status?: string;
}

/** Category 3 — Low value. Estimating optional; listing mandatory. */
export interface Category3Lead extends BaseLead {
  note?: string;
  est_aed?: number;
}

/** Excluded — no customer reply, no category per Tarun. */
export interface ExcludedLead {
  customer?: string;
  phone?: string;
  date?: string;
  reason: string;
}

export interface SnapshotPeriod {
  from: string;
  to: string;
  label: string;
}

export interface SnapshotSummary {
  cat1_total_aed: number;
  cat2_named_potential_aed: number;
  cat2_count: number;
  cat3_count: number;
  leads_total: number;
  disclaimer: string;
}

export interface Snapshot {
  period: SnapshotPeriod;
  generated: string;
  pricing_basis: string;
  summary: SnapshotSummary;
  category1_calculated: Category1Lead[];
  category2_big_bids: Category2Lead[];
  category3_low_value: Category3Lead[];
  excluded: ExcludedLead[];
  /** Injected by the loader from the filename, e.g. "2026-06-06_to_2026-07-06". */
  _slug?: string;
}
