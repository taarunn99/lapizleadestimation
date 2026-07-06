// Status badge — icon + label + color (color never carries meaning alone).

const MAP: Record<string, { label: string; dot: string; text: string; bg: string; icon: string }> = {
  open: { label: 'Open', dot: 'bg-open', text: 'text-open', bg: 'bg-open/10', icon: '●' },
  closed: { label: 'Closed', dot: 'bg-series-2', text: 'text-series-2', bg: 'bg-series-2/10', icon: '✓' },
  lost: { label: 'Lost', dot: 'bg-lost', text: 'text-lost', bg: 'bg-lost/10', icon: '✕' },
};

export default function StatusBadge({ status }: { status?: string }) {
  const key = (status || 'open').toLowerCase();
  const s = MAP[key] || {
    label: status || 'Unverified',
    dot: 'bg-ink-muted',
    text: 'text-ink-secondary',
    bg: 'bg-white/5',
    icon: '○',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${s.bg} ${s.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden />
      {s.label}
    </span>
  );
}
