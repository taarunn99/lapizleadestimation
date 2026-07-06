'use client';

import { useMemo, useState, useEffect } from 'react';
import type { Snapshot } from '@/lib/types';
import {
  cat1Total,
  cat2NamedPotential,
  leadsTotal,
  categorySplit,
  pipelineByEmirate,
  pipelineBySalesman,
  adSplit,
  roiMetrics,
  trendSeries,
  delta,
} from '@/lib/analytics';
import { aed, num, pct, multiple, prettyRange, prettyDate } from '@/lib/format';

import Section, { Panel } from './Section';
import StatCard from './StatCard';
import MonthSelector from './MonthSelector';
import DisclaimerBar from './DisclaimerBar';
import DataTable from './DataTable';
import BigBids from './BigBids';
import LowValue from './LowValue';
import RoiPanel from './RoiPanel';
import CategoryDonut from './charts/CategoryDonut';
import HBar from './charts/HBar';
import AdSplitChart from './charts/AdSplit';
import TrendLine from './charts/TrendLine';
import { SERIES } from '@/lib/analytics';

const NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'cat1', label: 'Calculated' },
  { id: 'cat2', label: 'Big bids' },
  { id: 'cat3', label: 'Low value' },
  { id: 'roi', label: 'ROI' },
];

// Default ROI assumptions used for headline KPIs (editable live in the ROI tab).
const DEFAULT_BUDGET = 5000;
const DEFAULT_MARGIN = 0.13;

export default function Dashboard({ snapshots }: { snapshots: Snapshot[] }) {
  const [activeSlug, setActiveSlug] = useState(
    snapshots[snapshots.length - 1]?._slug || '',
  );
  const [activeNav, setActiveNav] = useState('overview');

  const snap = useMemo(
    () => snapshots.find((s) => s._slug === activeSlug) || snapshots[snapshots.length - 1],
    [snapshots, activeSlug],
  );
  const activeIndex = snapshots.findIndex((s) => s._slug === snap?._slug);
  const prior = activeIndex > 0 ? snapshots[activeIndex - 1] : null;

  // Scrollspy
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveNav(visible[0].target.id);
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: [0, 0.25, 0.5] },
    );
    NAV.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  if (!snap) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-muted">
        No snapshots found in <code className="mx-1">/data</code>.
      </div>
    );
  }

  const pipeline = cat1Total(snap);
  const cat2Named = cat2NamedPotential(snap);
  const leads = leadsTotal(snap);
  const roi = roiMetrics(pipeline, leads, {
    budget: DEFAULT_BUDGET,
    margin: DEFAULT_MARGIN,
    conversion: 0.15,
  });

  const split = categorySplit(snap);
  const byEmirate = pipelineByEmirate(snap);
  const bySalesman = pipelineBySalesman(snap);
  const ad = adSplit(snap);
  const trend = trendSeries(snapshots);

  // Deltas vs prior snapshot
  const dPipeline = prior ? delta(pipeline, cat1Total(prior)) : null;
  const dLeads = prior ? delta(leads, leadsTotal(prior)) : null;
  const dCat2 = prior ? delta(cat2Named, cat2NamedPotential(prior)) : null;

  const inferredEmirates = byEmirate.some((e) => e.inferred);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-hairline">
        <div className="mx-auto max-w-6xl px-4 pb-4 pt-6 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-copper/15 font-display text-copper-hover">
                  L
                </span>
                <div>
                  <p className="font-display text-lg font-semibold leading-none text-ink-primary">
                    Lapiz Blue · Lead Revenue
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    UAE construction chemicals · pipeline at Zoho Books trader price
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <MonthSelector
                snapshots={snapshots}
                activeSlug={snap._slug || ''}
                onChange={setActiveSlug}
              />
            </div>
          </div>
        </div>

        {/* Sticky nav */}
        <nav className="sticky top-0 z-20 border-t border-hairline bg-page/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-3 sm:px-6">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className={[
                  'whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition-colors',
                  activeNav === n.id
                    ? 'border-copper text-ink-primary'
                    : 'border-transparent text-ink-muted hover:text-ink-secondary',
                ].join(' ')}
              >
                {n.label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* ── Overview ── */}
        <Section
          id="overview"
          eyebrow={snap.period.label}
          title="Overview"
          subtitle={
            <>
              Lead-flow pipeline for{' '}
              <span className="text-ink-primary">
                {prettyRange(snap.period.from, snap.period.to)}
              </span>
              . {leads} inbound WhatsApp leads · generated {prettyDate(snap.generated)}.
            </>
          }
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <StatCard
              index={0}
              accent
              label="Calculated pipeline"
              value={pipeline}
              format={aed}
              hint="Cat-1, trader price"
              delta={dPipeline}
            />
            <StatCard
              index={1}
              label="Cat-2 named potential"
              value={cat2Named}
              format={aed}
              hint={`${snap.category2_big_bids.length} big bids`}
              delta={dCat2}
            />
            <StatCard
              index={2}
              label="Lead count"
              value={leads}
              format={(n) => num(n)}
              hint="incl. excluded"
              delta={dLeads}
            />
            <StatCard
              index={3}
              label="Cost / lead"
              value={roi.cpl}
              format={aed}
              hint="@ AED 5,000 budget"
            />
            <StatCard
              index={4}
              label="Pipeline / dirham"
              value={roi.pipelinePerDirham}
              format={(n) => multiple(n)}
              hint="pipeline ÷ budget"
            />
            <StatCard
              index={5}
              label="Break-even conv."
              value={roi.breakeven * 100}
              format={(n) => pct(n, true)}
              hint="@ 13% margin"
            />
          </div>

          <DisclaimerBar className="mt-4" />

          {/* Charts grid */}
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel title="Where the value sits" subtitle="Quantified pipeline by category">
              <CategoryDonut data={split} />
            </Panel>

            <Panel
              title="Pipeline by emirate"
              subtitle={
                inferredEmirates
                  ? 'Cat-1 value · faded bars = emirate inferred from salesman/customer'
                  : 'Cat-1 value by emirate'
              }
            >
              <HBar data={byEmirate} color={SERIES.copper} />
            </Panel>

            <Panel title="Pipeline by salesman" subtitle="Cat-1 value routed per salesman">
              <HBar data={bySalesman} color={SERIES.copper} />
            </Panel>

            <Panel title="Ad vs organic" subtitle="Click-to-WhatsApp template heuristic">
              <AdSplitChart data={ad} />
            </Panel>

            <div className="lg:col-span-2">
              <Panel title="Month-over-month pipeline" subtitle="Calculated pipeline across weekly snapshots">
                <TrendLine data={trend} />
              </Panel>
            </div>
          </div>
        </Section>

        {/* ── Category 1 ── */}
        <Section
          id="cat1"
          eyebrow="Category 1"
          title="Calculated"
          subtitle="Material + quantity explicit or derivable by coverage. Value = qty × trader price. Click a row for context & flags."
        >
          <DataTable rows={snap.category1_calculated} />
        </Section>

        {/* ── Category 2 ── */}
        <Section
          id="cat2"
          eyebrow="Category 2"
          title="Big bids"
          subtitle="Large but often unquantifiable — tenders, BOQs, trader onboardings, export inquiries. Full project context kept verbatim."
          right={
            <div className="rounded-lg border border-hairline bg-surface-1 px-3 py-2 text-right">
              <p className="text-[11px] uppercase tracking-wider text-ink-muted">Named potential</p>
              <p className="font-display text-lg tabular-nums text-copper-hover">{aed(cat2Named)}</p>
            </div>
          }
        >
          <BigBids bids={snap.category2_big_bids} />
        </Section>

        {/* ── Category 3 ── */}
        <Section
          id="cat3"
          eyebrow="Category 3"
          title="Low value"
          subtitle="Small or vague leads. Estimating is optional; listing is mandatory. Excluded (no-reply) leads noted below."
        >
          <LowValue rows={snap.category3_low_value} excluded={snap.excluded || []} />
        </Section>

        {/* ── ROI ── */}
        <Section
          id="roi"
          eyebrow="Return on ad spend"
          title="ROI & scale model"
          subtitle="Adjust budget, margin and close-rate to pressure-test the ad investment. Inputs are live and unsaved."
        >
          <RoiPanel pipeline={pipeline} leads={leads} ad={ad} />
        </Section>

        {/* Footer */}
        <footer className="border-t border-hairline py-8 text-xs text-ink-muted">
          <p>
            {snap.pricing_basis}. Data snapshot{' '}
            <code className="text-ink-secondary">{snap._slug}.json</code>.
          </p>
          <p className="mt-1">
            Weekly append-only history · see <code className="text-ink-secondary">PROCESS.md</code>{' '}
            for the Saturday runbook. Internal tool — not for external distribution.
          </p>
        </footer>
      </main>
    </div>
  );
}
