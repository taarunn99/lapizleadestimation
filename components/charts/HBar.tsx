'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
  LabelList,
} from 'recharts';
import type { BarDatum } from '@/lib/analytics';
import { aed, aedCompact } from '@/lib/format';
import { TooltipShell, TooltipRow } from './ChartTooltip';

interface HBarProps {
  data: BarDatum[];
  color?: string;
  unit?: string; // e.g. "leads"
}

export default function HBar({ data, color = '#BE7F3E', unit = 'leads' }: HBarProps) {
  const height = Math.max(120, data.length * 40 + 16);
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 56, bottom: 4, left: 4 }}
        barCategoryGap={10}
      >
        <XAxis type="number" hide domain={[0, max * 1.02]} />
        <YAxis
          type="category"
          dataKey="name"
          width={116}
          tickLine={false}
          axisLine={false}
          tick={{ fill: '#A8A69E', fontSize: 12 }}
        />
        <Tooltip
          cursor={{ fill: 'rgba(255,255,255,0.04)' }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload as BarDatum;
            return (
              <TooltipShell
                title={d.name + (d.inferred ? '  · inferred' : '')}
                rows={
                  <>
                    <TooltipRow swatch={color} label="Pipeline" value={aed(d.value)} />
                    <TooltipRow label={unit} value={`${d.count}`} />
                  </>
                }
              />
            );
          }}
        />
        <Bar dataKey="value" radius={[4, 4, 4, 4]} isAnimationActive={false} minPointSize={2}>
          {data.map((d, i) => (
            <Cell key={i} fill={color} fillOpacity={d.inferred ? 0.55 : 1} />
          ))}
          <LabelList
            dataKey="value"
            position="right"
            formatter={(v: number) => aedCompact(v)}
            className="tabular-nums"
            fill="#A8A69E"
            fontSize={11}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
