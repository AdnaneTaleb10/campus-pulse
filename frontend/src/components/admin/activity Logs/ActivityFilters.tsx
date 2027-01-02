import type { ActivityAction } from "../../../types/api";
import FilterDropdown from "../../shared/FilterDropdown";
import SearchInput from "../shared/SearchInput";

export type ActivityFilter = "all" | ActivityAction;

type Props = {
  search: string;
  filter: ActivityFilter;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: ActivityFilter) => void;
};

const actions: ActivityAction[] = [
  "Created",
  "Updated",
  "Deleted",
  "Restored",
  "Published",
  "Unpublished",
  "Accepted",
  "Rejected",
  "Replied",
];

export default function ActivityFilters({
  search,
  filter,
  onSearchChange,
  onFilterChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search by person, target or department"
        label="Search activity"
      />
      <FilterDropdown
        value={filter}
        onChange={(value) => onFilterChange(value as ActivityFilter)}
        label="Action"
        className="sm:w-52"
        options={[
          { value: "all", label: "All actions" },
          ...actions.map((action) => ({ value: action, label: action })),
        ]}
      />
    </div>
  );
}
