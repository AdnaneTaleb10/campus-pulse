import { useOutletContext } from "react-router-dom";

import type { AdminUser } from "../../layouts/admin/AdminLayout";
import ActivityTable from "../../components/admin/activity Logs/ActivityTable";

import { initialActivityLogs } from "../../data/activityLogsData";
import { useLocalData } from "../../data/localStore";

export default function ActivityLogs() {
  const user = useOutletContext<AdminUser>();

  const [activityLogs] = useLocalData("activity", initialActivityLogs);

  const visibleActivityLogs =
    user.role === "Department Manager"
      ? activityLogs.filter(
          (activity) => activity.departmentId === user.departmentId,
        )
      : activityLogs;

  const sortedActivityLogs = [...visibleActivityLogs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <ActivityTable logs={sortedActivityLogs} />
    </div>
  );
}
