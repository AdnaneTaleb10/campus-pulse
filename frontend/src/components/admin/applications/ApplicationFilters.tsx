import type { ApplicationStatus } from "../../../types/api";
import FilterTabs from "../shared/FilterTabs";
import SearchInput from "../shared/SearchInput";

export type ApplicationFilter = "all" | ApplicationStatus;

type Props = {
  search: string;
  filter: ApplicationFilter;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: ApplicationFilter) => void;
};

const filters: { value: ApplicationFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
];

export default function ApplicationFilters({
  search,
  filter,
  onSearchChange,
  onFilterChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search by name or email"
        label="Search applications"
      />
      <FilterTabs
        value={filter}
        options={filters}
        onChange={onFilterChange}
        label="Status"
      />
    </div>
  );
}
