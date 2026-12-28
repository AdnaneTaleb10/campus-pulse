
import { Search } from "lucide-react";

import type { ActivityAction } from "../../../data/activityLogsData";

export type ActivityFilter = "all" | ActivityAction;

type Props = {
    search: string;
    filter: ActivityFilter;
    onSearchChange: (value: string) => void;
    onFilterChange: (value: ActivityFilter) => void;
};

const filters: { value: ActivityFilter; label: string }[] = [
    { value: "all", label: "All Activities" },
    { value: "Created", label: "Created" },
    { value: "Updated", label: "Updated" },
    { value: "Deleted", label: "Deleted" },
    { value: "Published", label: "Published" },
    { value: "Unpublished", label: "Unpublished" },
    { value: "Accepted", label: "Accepted" },
    { value: "Rejected", label: "Rejected" },
    { value: "Replied", label: "Replied" },
];

export default function ActivityFilters({
                                            search,
                                            filter,
                                            onSearchChange,
                                            onFilterChange,
                                        }: Props) {
    return (
        <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="relative">
                <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                    type="text"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Search by actor, action or target..."
                    className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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
