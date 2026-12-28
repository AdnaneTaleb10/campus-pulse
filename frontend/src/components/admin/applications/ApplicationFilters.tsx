
import { Search } from "lucide-react";
import type { ApplicationStatus } from "../../../data/applicationsData";

export type ApplicationFilter =
    | "all"
    | ApplicationStatus;

type Props = {
    search: string;
    filter: ApplicationFilter;
    onSearchChange: (value: string) => void;
    onFilterChange: (value: ApplicationFilter) => void;
};

const filters: { value: ApplicationFilter; label: string }[] = [
    { value: "all", label: "All Applications" },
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
        <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 lg:w-80">
                <Search size={19} className="text-gray-400" />

                <input
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full text-sm outline-none"
                />
            </div>

            <div className="flex flex-wrap gap-2">
                {filters.map((item) => (
                    <button
                        key={item.value}
                        type="button"
                        onClick={() => onFilterChange(item.value)}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                            filter === item.value
                                ? "bg-indigo-600 text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
