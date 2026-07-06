'use client';

import { useState } from 'react';
import {
  roiMetrics,
  scenarioTable,
  scaleProjections,
  SCALE_RULE,
  SERIES,
  type AdSplit as AdSplitData,
} from '@/lib/analytics';
import { aed, num, pct, multiple } from '@/lib/format';
import { Panel } from './Section';
import AdSplitChart from './charts/AdSplit';
import DisclaimerBar from './DisclaimerBar';

interface RoiPanelProps {
  pipeline: number;
  leads: number;
  ad: AdSplitData;
}

function NumberInput({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
  min = 0,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-ink-muted">
        {label}
      </span>
      <div className="flex items-center rounded-lg border border-hairline bg-surface-2 focus-within:border-copper/50">
        {prefix && <span className="pl-3 text-sm text-ink-muted">{prefix}</span>}
        <input
          type="number"
          value={value}
          min={min}
          step={step}
          onChange={(e) => onChange(Math.max(min, Number(e.target.value) || 0))}
          className="w-full bg-transparent px-3 py-2 text-sm font-medium tabular-nums text-ink-primary outline-none"
        />
        {suffix && <span className="pr-3 text-sm text-ink-muted">{suffix}</span>}
      </div>
    </label>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: 'good' | 'bad' }) {
  return (
    <div className="rounded-lg border border-hairline bg-surface-2 p-3">
      <p className="text-[11px] uppercase tracking-wider text-ink-muted">{label}</p>
      <p
        className={[
          'mt-1 font-display text-xl tabular-nums',
          tone === 'good' ? 'text-open' : tone === 'bad' ? 'text-lost' : 'text-ink-primary',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}

export default function RoiPanel({ pipeline, leads, ad }: RoiPanelProps) {
  const [budget, setBudget] = useState(5000);
  const [marginPct, setMarginPct] = useState(13);
  const [conversionPct, setConversionPct] = useState(15);
  const [adShare, setAdShare] = useState(50);

  const margin = marginPct / 100;
  const conversion = conversionPct / 100;

  const m = roiMetrics(pipeline, leads, { budget, margin, conversion });
  const scenarios = scenarioTable(pipeline, margin, budget);
  const projections = scaleProjections(pipeline, leads, budget);

  return (
    <div className="space-y-6">
      {/* Inputs + headline outputs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,340px)_1fr]">
        <Panel title="Assumptions" subtitle="Editable — nothing is persisted (no localStorage).">
          <div className="space-y-3">
            <NumberInput
              label="Monthly ad budget"
              value={budget}
              onChange={setBudget}
              prefix="AED"
              step={500}
            />
            <NumberInput
              label="Blended gross margin"
              value={marginPct}
              onChange={setMarginPct}
              suffix="%"
              step={1}
            />
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  Conversion rate
                </span>
                <span className="tabular-nums text-sm font-semibold text-copper-hover">
                  {conversionPct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={1}
                value={conversionPct}
                onChange={(e) => setConversionPct(Number(e.target.value))}
                className="w-full"
                aria-label="Conversion rate"
              />
              <div className="mt-1 flex justify-between text-[10px] text-ink-muted">
                <span>0%</span>
                <span
                  className="tabular-nums"
                  title="Break-even conversion"
                >
                  break-even {pct(m.breakeven)}
                </span>
                <span>40%</span>
              </div>
            </div>
            {!ad.tracked && (
              <NumberInput
                label="Assumed ad-attributed share"
                value={adShare}
                onChange={(v) => setAdShare(Math.min(100, v))}
                suffix="%"
                step={5}
              />
            )}
          </div>
        </Panel>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Metric label="Cost / lead" value={aed(m.cpl)} tone={m.cpl <= SCALE_RULE.maxCpl ? 'good' : 'bad'} />
          <Metric label="Pipeline / dirham" value={multiple(m.pipelinePerDirham)} />
          <Metric label="Break-even conv." value={pct(m.breakeven)} />
          <Metric
            label={`GP @ ${conversionPct}%`}
            value={aed(m.grossProfit)}
          />
          <Metric
            label={`Net @ ${conversionPct}%`}
            value={aed(m.netProfit)}
            tone={m.netProfit >= 0 ? 'good' : 'bad'}
          />
          <Metric
            label={`ROI @ ${conversionPct}%`}
            value={pct(m.roi)}
            tone={m.roi >= 0 ? 'good' : 'bad'}
          />
        </div>
      </div>

      {/* Scenario table + ad attribution */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_minmax(0,380px)]">
        <Panel title="Conversion scenarios" subtitle={`Booked = pipeline × close-rate · GP = booked × ${marginPct}% margin`}>
          <div className="scroll-x">
            <table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="border-b border-hairline text-left text-[11px] uppercase tracking-wider text-ink-muted">
                  <th className="py-2 pr-3 font-semibold">Close rate</th>
                  <th className="py-2 px-3 text-right font-semibold">Booked</th>
                  <th className="py-2 px-3 text-right font-semibold">Gross profit</th>
                  <th className="py-2 px-3 text-right font-semibold">Net</th>
                  <th className="py-2 pl-3 text-right font-semibold">ROI</th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((row) => {
                  const active = Math.abs(row.rate * 100 - conversionPct) < 2.5;
                  return (
                    <tr
                      key={row.rate}
                      className={`border-b border-hairline/50 tabular-nums ${active ? 'bg-copper-soft' : ''}`}
                    >
                      <td className="py-2 pr-3 font-medium text-ink-primary">
                        {pct(row.rate, false, 0)}
                        {active && <span className="ml-1.5 text-[10px] text-copper">◀ slider</span>}
                      </td>
                      <td className="py-2 px-3 text-right text-ink-secondary">{aed(row.booked)}</td>
                      <td className="py-2 px-3 text-right text-ink-secondary">{aed(row.grossProfit)}</td>
                      <td className={`py-2 px-3 text-right ${row.netProfit >= 0 ? 'text-open' : 'text-lost'}`}>
                        {aed(row.netProfit)}
                      </td>
                      <td className={`py-2 pl-3 text-right font-semibold ${row.roi >= 0 ? 'text-open' : 'text-lost'}`}>
                        {pct(row.roi)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Ad attribution" subtitle="Click-to-WhatsApp template-opener heuristic">
          <AdSplitChart data={ad} assumedShare={adShare / 100} />
        </Panel>
      </div>

      {/* Scale decision */}
      <Panel
        title="Scale decision"
        subtitle={`Rule: scale only if projected CPL ≤ AED ${SCALE_RULE.maxCpl} AND pipeline/dirham ≥ ${SCALE_RULE.minPerDirham}× · projections at 75% step efficiency`}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {projections.map((p) => (
            <div
              key={p.multiplier}
              className={[
                'rounded-lg border p-4',
                p.eligible ? 'border-open/30 bg-open/[0.06]' : 'border-lost/25 bg-lost/[0.05]',
              ].join(' ')}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg text-ink-primary">{p.multiplier}× budget</span>
                <span
                  className={[
                    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                    p.eligible ? 'bg-open/15 text-open' : 'bg-lost/15 text-lost',
                  ].join(' ')}
                >
                  {p.eligible ? '✓ Meets rule' : '✕ Hold'}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <Cell label="Spend" value={aed(p.budget)} />
                <Cell label="Proj. leads" value={num(p.leads)} />
                <Cell
                  label="Proj. CPL"
                  value={aed(p.cpl)}
                  ok={p.cpl <= SCALE_RULE.maxCpl}
                />
                <Cell
                  label="Pipeline/dirham"
                  value={multiple(p.perDirham)}
                  ok={p.perDirham >= SCALE_RULE.minPerDirham}
                />
                <Cell label="Proj. pipeline" value={aed(p.pipeline)} span />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-snug text-ink-muted">
          Pre-condition (PROCESS.md): go 2× for one measured month only after ad tracking + a
          follow-up SLA are in place. Known leak — salesman follow-up failures (Jun 8 Fosroc lead);
          track time-to-first-response before adding budget.
        </p>
        <DisclaimerBar className="mt-3" />
      </Panel>
    </div>
  );
}

function Cell({ label, value, ok, span }: { label: string; value: string; ok?: boolean; span?: boolean }) {
  return (
    <div className={span ? 'col-span-2' : ''}>
      <p className="text-ink-muted">{label}</p>
      <p
        className={[
          'tabular-nums font-medium',
          ok === undefined ? 'text-ink-primary' : ok ? 'text-open' : 'text-lost',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}
