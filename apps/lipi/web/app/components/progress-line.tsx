/** How far along something is, from 0 to 1. */
export function ProgressLine({ label, ratio }: { label: string; ratio: number }) {
  const percent = Math.round(ratio * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      className="h-2 overflow-hidden rounded-full bg-subtle"
    >
      <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${percent}%` }} />
    </div>
  );
}
