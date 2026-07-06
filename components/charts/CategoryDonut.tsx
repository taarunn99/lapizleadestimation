'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { SplitDatum } from '@/lib/analytics';
import { aed } from '@/lib/format';
import { TooltipShell, TooltipRow } from './ChartTooltip';

export default function CategoryDonut({ data }: { data: SplitDatum[] }) {
  const shown = data.filter((d) => d.value > 0);
  const total = shown.reduce((s, d) => s + d.value, 0);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <div className="relative h-[190px] w-[190px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={shown}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={2}
              stroke="#141416"
              strokeWidth={2}
              startAngle={90}
              endAngle={-270}
            >
              {shown.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload as SplitDatum;
                return (
                  <TooltipShell
                    title={d.name}
                    rows={
                      <>
                        <TooltipRow swatch={d.color} label="Value" value={aed(d.value)} />
                        <TooltipRow
                          label="Share"
                          value={total ? `${((d.value / total) * 100).toFixed(1)}%` : '—'}
                        />
                        <TooltipRow label="Leads" value={`${d.count}`} />
                      </>
                    }
                  />
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase tracking-widest text-ink-muted">Quantified</span>
          <span className="font-display text-lg tabular-nums text-ink-primary">{aed(total)}</span>
        </div>
      </div>
      <ul className="w-full space-y-2">
        {data.map((d) => (
          <li key={d.name} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-ink-secondary">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: d.color }} aria-hidden />
              {d.name}
              <span className="text-ink-muted">· {d.count}</span>
            </span>
            <span className="tabular-nums font-medium text-ink-primary">
              {d.value > 0 ? aed(d.value) : '—'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
