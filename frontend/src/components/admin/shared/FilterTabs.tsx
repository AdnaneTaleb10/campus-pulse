type Props<T extends string> = {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
};

/** One-click filter for a short, fixed set of options. */
export default function FilterTabs<T extends string>({
  value,
  options,
  onChange,
  label,
}: Props<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
            value === option.value
              ? "border-dark bg-dark text-white"
              : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-primary"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
