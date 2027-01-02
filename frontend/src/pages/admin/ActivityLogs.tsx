import { useState } from "react";
import { useApi } from "../../api/client";
import type { ActivityLog } from "../../types/api";
import code from "../../assets/images/site/code.webp";
import ActivityFilters, {
  type ActivityFilter,
} from "../../components/admin/activity Logs/ActivityFilters";
import ActivityStats from "../../components/admin/activity Logs/ActivityStats";
import ActivityTable from "../../components/admin/activity Logs/ActivityTable";
import AdminPage from "../../components/admin/shared/AdminPage";
import LoadState from "../../components/shared/LoadState";

export default function ActivityLogs() {
  const { data, error, reload } = useApi<ActivityLog[]>("/admin/activity-logs");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ActivityFilter>("all");

  if (!data) return <LoadState error={error} onRetry={reload} />;

  const term = search.trim().toLowerCase();
  const logs = data.filter(
    (log) =>
      (filter === "all" || log.action === filter) &&
      `${log.actorName} ${log.actorRole} ${log.action} ${log.target} ${log.description} ${log.departmentName ?? "Club-wide"}`
        .toLowerCase()
        .includes(term),
  );

  return (
    <AdminPage
      title="Activity logs"
      image={code}
      intro="A read-only history of what staff have changed."
      stats={<ActivityStats logs={data} />}
    >
      <ActivityFilters
        search={search}
        filter={filter}
        onSearchChange={setSearch}
        onFilterChange={setFilter}
      />
      {/* A new search or filter starts again from the first page. */}
      <ActivityTable key={`${filter} ${term}`} logs={logs} />
    </AdminPage>
  );
}
