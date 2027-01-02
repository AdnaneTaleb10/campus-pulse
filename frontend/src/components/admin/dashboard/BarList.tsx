import { Link } from "react-router-dom";

export type Bar = {
  label: string;
  value: number;
  to?: string;
};

/** Horizontal bars for comparing counts. Every value is also written out. */
export default function BarList({ bars }: { bars: Bar[] }) {
  const max = Math.max(1, ...bars.map((bar) => bar.value));

  return (
    <ul className="space-y-1">
      {bars.map(({ label, value, to }) => {
        const row = (
          <>
            <span className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-slate-700 group-hover:text-primary">
                {label}
              </span>
              <span className="font-semibold tabular-nums text-dark">
                {value}
              </span>
            </span>
            <span className="mt-1.5 block h-2 rounded-r bg-indigo-50">
              <span
                className="block h-full rounded-r bg-primary"
                style={{ width: `${(value / max) * 100}%` }}
              />
            </span>
          </>
        );
        const className =
          "group -mx-2 block rounded-lg px-2 py-2 transition hover:bg-indigo-50/60";

        return (
          <li key={label}>
            {to ? (
              <Link to={to} className={className}>
                {row}
              </Link>
            ) : (
              <div className={className}>{row}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
