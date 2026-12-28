import { Search } from "lucide-react";
import type { NotificationType } from "../../../types/notification";

export type NotificationFilterType =
    | "all"
    | "unread"
    | "read";

type Props = {
    search: string;
    onSearchChange: (value: string) => void;
    filter: NotificationFilterType;
    onFilterChange: (value: NotificationFilterType) => void;
    typeFilter: NotificationType | "all";
    onTypeFilterChange: (value: NotificationType | "all") => void;
};

export default function NotificationFilters({
                                                search,
                                                onSearchChange,
                                                filter,
                                                onFilterChange,
                                                typeFilter,
                                                onTypeFilterChange,
                                            }: Props) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                <div className="relative w-full lg:max-w-sm">
                    <Search
                        size={19}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search notifications..."
                        className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <select
                        value={filter}
                        onChange={(e) =>
                            onFilterChange(e.target.value as NotificationFilterType)
                        }
                        className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="all">All notifications</option>
                        <option value="unread">Unread</option>
                        <option value="read">Read</option>
                    </select>

                    <select
                        value={typeFilter}
                        onChange={(e) =>
                            onTypeFilterChange(
                                e.target.value as NotificationType | "all"
                            )
                        }
                        className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="all">All types</option>
                        <option value="application">Applications</option>
                        <option value="inquiry">Inquiries</option>
                        <option value="system">System</option>
                    </select>
                </div>
            </div>
        </div>
    );
}