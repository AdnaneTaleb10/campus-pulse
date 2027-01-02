import { useEffect, useState } from "react";

import type { ActivityLog } from "../../data/activityLogsData";
import ActivityTable from "../../components/admin/activity Logs/ActivityTable";

export default function ActivityLogs() {
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchActivityLogs() {
      try {
        const response = await fetch("/api/admin/activity-logs", {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load activity logs.");
        }

        setActivityLogs(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchActivityLogs();
  }, []);

  if (loading) {
    return <p className="text-sm text-gray-500">Loading activity logs...</p>;
  }

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <ActivityTable logs={activityLogs} />
    </div>
  );
}
