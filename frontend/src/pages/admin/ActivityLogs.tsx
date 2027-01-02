import { useApi } from "../../api/client";
import type { ActivityLog } from "../../types/api";
import ActivityTable from "../../components/admin/activity Logs/ActivityTable";
import LoadState from "../../components/shared/LoadState";

export default function ActivityLogs() {
  const { data, error, reload } = useApi<ActivityLog[]>("/admin/activity-logs");

  if (!data) return <LoadState error={error} onRetry={reload} />;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <ActivityTable logs={data} />
    </div>
  );
}
