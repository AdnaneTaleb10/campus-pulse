import { Search } from "lucide-react";
import FilterDropdown from "../../shared/FilterDropdown";

const categories = [
  "Frontend",
  "Backend",
  "UI/UX",
  "Design",
  "Photography",
  "Mobile Development",
  "Cybersecurity",
];

type EventsFiltersProps = {
  search: string;
  category: string;
  status: string;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onStatusChange: (value: string) => void;
};

function EventsFilters({
  search,
  category,
  status,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
}: EventsFiltersProps) {
  return (
    <section className="bg-white py-8 shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 md:flex-row sm:px-6 lg:px-8">
        <div className="relative w-full md:flex-1">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search events..."
            className="w-full rounded-xl border border-gray-300 py-3 pl-12 pr-4 outline-none focus:border-transparent focus:ring-2 focus:ring-primary"
          />
        </div>

        <FilterDropdown
          value={category}
          onChange={onCategoryChange}
          label="Category"
          className="w-full md:w-44"
          options={[
            { label: "All Categories", value: "" },
            ...categories.map((item) => ({ label: item, value: item })),
          ]}
        />

        <FilterDropdown
          value={status}
          onChange={onStatusChange}
          label="Event status"
          className="w-full md:w-40"
          options={[
            { label: "All Events", value: "" },
            { label: "Upcoming", value: "upcoming" },
            { label: "Past", value: "past" },
          ]}
        />
      </div>
    </section>
  );
}

export default EventsFilters;
