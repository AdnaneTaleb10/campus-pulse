type Stat = {
  label: string;
  value: number | string;
  note?: string;
};

const columns: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-4",
};

/** Key figures, in the style of the public homepage. */
export default function StatStrip({ stats }: { stats: Stat[] }) {
  return (
    <dl
      className={`grid gap-x-4 gap-y-5 border-t border-white/15 py-5 ${columns[stats.length] ?? "grid-cols-2"}`}
    >
      {stats.map(({ label, value, note }) => (
        <div key={label} className="flex min-w-0 flex-col-reverse justify-end">
          <dt className="text-sm text-indigo-200">
            {label}
            {note && <span className="block text-indigo-300">{note}</span>}
          </dt>
          <dd
            data-stat
            className={`font-display font-bold tabular-nums text-accent ${
              typeof value === "number" ? "text-3xl" : "text-xl leading-9"
            }`}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
