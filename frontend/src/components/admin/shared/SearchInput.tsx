import { Search } from "lucide-react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
};

export default function SearchInput({
  value,
  onChange,
  placeholder,
  label,
}: Props) {
  return (
    <div className="relative min-w-0 flex-1">
      <Search
        size={18}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none focus:border-primary focus:ring-4 focus:ring-indigo-50"
      />
    </div>
  );
}
