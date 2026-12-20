import { type KeyboardEvent, type PointerEvent, useState } from "react";

/** `at` places the point in time, so that missing days leave their gap. `label` names it, such as a date. */
export type Point = { at: number; label: string; value: number };

type Props = { name: string; points: Point[]; format: (value: number) => string };

/** One number over time, from 0, with each point's value on hover, tap or the arrow keys. For two points or more. */
export function LineChart({ name, points, format }: Props) {
  const [chosen, setChosen] = useState<number>();
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const largest = Math.max(...points.map(({ value }) => value), 1);
  const x = ({ at }: Point) => ((at - first.at) / (last.at - first.at)) * 100;
  const y = ({ value }: Point) => 100 - (value / largest) * 100;
  const line = points.map((point) => `${x(point)},${y(point)}`).join(" ");
  const shown = chosen === undefined ? last : (points[chosen] ?? last);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const pointer = ((event.clientX - box.left) / box.width) * 100;
    const distance = (point: Point) => Math.abs(x(point) - pointer);
    setChosen(points.reduce((nearest, point, i) => (distance(point) < distance(points[nearest]!) ? i : nearest), 0));
  };

  const step = (event: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by) return;
    event.preventDefault();
    setChosen((current = points.length - 1) => Math.min(Math.max(current + by, 0), points.length - 1));
  };

  return (
    <figure className="space-y-2">
      <figcaption className="flex justify-between gap-4 text-xs text-muted">
        <span>{name}</span>
        <span aria-live="polite">
          <strong className="font-medium text-ink tabular-nums">{format(shown.value)}</strong> {shown.label}
        </span>
      </figcaption>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${name} over time. Use the arrow keys to read each point.`}
        className="relative h-24 touch-pan-y border-b border-line focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={() => setChosen(undefined)}
        onKeyDown={step}
        onBlur={() => setChosen(undefined)}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
          <polygon points={`0,100 ${line} 100,100`} className="fill-brand/10" />
          <polyline points={line} fill="none" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-brand-ink" />
        </svg>
        {chosen !== undefined && <span className="absolute inset-y-0 w-px bg-line-strong" style={{ left: `${x(shown)}%` }} />}
        <span
          className="absolute size-2.5 -translate-1/2 rounded-full bg-brand-ink ring-2 ring-surface"
          style={{ left: `${x(shown)}%`, top: `${y(shown)}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>{first.label}</span>
        <span>{last.label}</span>
      </div>
    </figure>
  );
}
