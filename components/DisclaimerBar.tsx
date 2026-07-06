export default function DisclaimerBar({
  text,
  className = '',
}: {
  text?: string;
  className?: string;
}) {
  const body =
    text ||
    'Pipeline at trader price; most leads will not convert — this measures lead-flow value, not booked revenue.';
  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border border-warn/20 bg-warn/[0.06] px-3 py-2 ${className}`}
    >
      <span className="mt-[1px] text-warn" aria-hidden>
        ⚠
      </span>
      <p className="text-xs leading-snug text-ink-secondary">{body}</p>
    </div>
  );
}
