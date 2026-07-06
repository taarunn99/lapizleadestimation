'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Dot,
} from 'recharts';
import type { TrendPoint } from '@/lib/analytics';
import { SERIES } from '@/lib/analytics';
import { aed, aedCompact, prettyRange } from '@/lib/format';
import { TooltipShell, TooltipRow } from './ChartTooltip';

export default function TrendLine({ data }: { data: TrendPoint[] }) {
  if (data.length < 2) {
    return (
      <div className="flex h-[240px] flex-col items-center justify-center rounded-lg border border-dashed border-hairline bg-surface-2/40 text-center">
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-copper-soft text-copper-hover">
          ◔
        </div>
        <p className="text-sm font-medium text-ink-secondary">One snapshot so far</p>
        <p className="mt-1 max-w-xs text-xs text-ink-muted">
          The month-over-month pipeline trend appears here automatically once a second weekly
          snapshot lands in <code>/data</code>.
        </p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 12, right: 16, bottom: 4, left: 4 }}>
        <CartesianGrid stroke="#2c2c2a" strokeDasharray="0" vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={{ stroke: '#383835' }}
          tick={{ fill: '#898781', fontSize: 11 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={52}
          tick={{ fill: '#898781', fontSize: 11 }}
          tickFormatter={(v: number) => aedCompact(v).replace('AED ', '')}
        />
        <Tooltip
          cursor={{ stroke: '#383835' }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload as TrendPoint;
            return (
              <TooltipShell
                title={`${d.label} · ${prettyRange(d.from, d.from)}`}
                rows={
                  <>
                    <TooltipRow swatch={SERIES.copper} label="Pipeline" value={aed(d.pipeline)} />
                    <TooltipRow label="Leads" value={`${d.leads}`} />
                    <TooltipRow label="Cat-2 named" value={aed(d.cat2Named)} />
                  </>
                }
              />
            );
          }}
        />
        <Line
          type="monotone"
          dataKey="pipeline"
          stroke={SERIES.copper}
          strokeWidth={2}
          isAnimationActive={false}
          dot={<Dot r={4} fill={SERIES.copper} stroke="#141416" strokeWidth={2} />}
          activeDot={{ r: 6, fill: SERIES.copper, stroke: '#141416', strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
