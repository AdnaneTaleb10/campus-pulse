
import { useMemo, useState } from "react";
import { History, ShieldAlert } from "lucide-react";
import { useOutletContext } from "react-router-dom";

import type { AdminUser } from "../../layouts/admin/AdminLayout";

import ActivityStats from "../../components/admin/activity Logs/ActivityStats";
import ActivityFilters, {
    type ActivityFilter,
} from "../../components/admin/activity Logs/ActivityFilters";
import ActivityTable from "../../components/admin/activity Logs/ActivityTable";

import { initialActivityLogs, type ActivityLog } from "../../data/activityLogsData";
import { useLocalData } from "../../data/localStore";

export default function ActivityLogs() {
    const user = useOutletContext<AdminUser>();

    const [logs] = useLocalData<ActivityLog[]>("activity", initialActivityLogs);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<ActivityFilter>("all");

    // Club Leader and HR can view all logs.
    // Department Manager can only view logs from their department.
    const visibleLogs = useMemo(() => {
        if (user.role === "Department Manager") {
            if (user.departmentId === null) {
                return [];
            }

            return logs.filter(
                (log) => log.departmentId === user.departmentId
            );
        }

        return logs;
    }, [logs, user.role, user.departmentId]);

    // Apply search and action filters to the logs the user is allowed to see.
    const filteredLogs = useMemo(() => {
        return visibleLogs.filter((log) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                log.actorName.toLowerCase().includes(searchText) ||
                log.actorRole.toLowerCase().includes(searchText) ||
                log.action.toLowerCase().includes(searchText) ||
                log.target.toLowerCase().includes(searchText) ||
                log.description.toLowerCase().includes(searchText) ||
                (log.departmentName ?? "").toLowerCase().includes(searchText);

            const matchesFilter =
                filter === "all" || log.action === filter;

            return matchesSearch && matchesFilter;
        });
    }, [visibleLogs, search, filter]);

    // Department Managers must have a department assigned.
    if (
        user.role === "Department Manager" &&
        user.departmentId === null
    ) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="max-w-md rounded-2xl border border-amber-100 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                        <ShieldAlert size={28} />
                    </div>

                    <h2 className="mt-5 text-xl font-bold text-gray-900">
                        Department Not Assigned
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Your account is not assigned to a department.
                        Please contact the Club Leader.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-7">
            {/* Page Header */}
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <History size={25} />
                </div>

                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Activity Logs
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Review important actions performed in the system.
                    </p>
                </div>
            </div>

            {/* Statistics */}
            <ActivityStats logs={visibleLogs} />

            {/* Search and Filters */}
            <ActivityFilters
                search={search}
                filter={filter}
                onSearchChange={setSearch}
                onFilterChange={setFilter}
            />

            {/* Activity History */}
            <ActivityTable logs={filteredLogs} />
        </div>
    );
}
