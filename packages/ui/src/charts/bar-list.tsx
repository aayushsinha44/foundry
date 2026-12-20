import { type Part, SplitBar } from "./split-bar";

export type Bar = { name: string; total: number; parts: Part[] };

type Props = { bars: Bar[]; format: (value: number) => string };

/** Horizontal bars on one scale, each split into parts. */
export function BarList({ bars, format }: Props) {
  const largest = Math.max(...bars.map(({ total }) => total)) || 1;

  return (
    <ul className="space-y-4">
      {bars.map(({ name, total, parts }) => (
        <li key={name} className="space-y-1">
          <div className="flex justify-between gap-4 text-sm">
            <span className="truncate">{name}</span>
            <span className="shrink-0 font-medium tabular-nums">{format(total)}</span>
          </div>
          <div style={{ width: `${(total / largest) * 100}%` }}>
            <SplitBar parts={parts} format={format} />
          </div>
        </li>
      ))}
    </ul>
  );
}
