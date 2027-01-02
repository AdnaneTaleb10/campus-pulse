import { Search } from "lucide-react";
import type { EventCategory } from "../../../types/api";
import FilterDropdown from "../../shared/FilterDropdown";

const categories: EventCategory[] = [
  "Frontend",
  "Backend",
  "UI/UX",
  "Design",
  "Photography",
  "Mobile Development",
  "Cybersecurity",
];

type PublicEventFiltersProps = {
  search: string;
  category: string;
  period: string;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onPeriodChange: (value: string) => void;
};

function PublicEventFilters({
  search,
  category,
  period,
  onSearchChange,
  onCategoryChange,
  onPeriodChange,
}: PublicEventFiltersProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_14rem_13rem]">
      <div className="relative sm:col-span-2 lg:col-span-1">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title, department or place"
          aria-label="Search events"
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none focus:border-primary focus:ring-4 focus:ring-indigo-50"
        />
      </div>

      <FilterDropdown
        value={category}
        onChange={onCategoryChange}
        label="Category"
        options={[
          { label: "All categories", value: "all" },
          ...categories.map((item) => ({ label: item, value: item })),
        ]}
      />

      <FilterDropdown
        value={period}
        onChange={onPeriodChange}
        label="Period"
        options={[
          { label: "All dates", value: "all" },
          { label: "Coming up", value: "current" },
          { label: "Past events", value: "past" },
        ]}
      />
    </div>
  );
}

export default PublicEventFilters;
