import type { ActivityAction, ActivityLog } from "../../../types/api";
import StatStrip from "../shared/StatStrip";

export default function ActivityStats({ logs }: { logs: ActivityLog[] }) {
  const count = (action: ActivityAction) =>
    logs.filter((log) => log.action === action).length;

  return (
    <StatStrip
      stats={[
        { label: "actions recorded", value: logs.length },
        { label: "created", value: count("Created") },
        { label: "updated", value: count("Updated") },
        { label: "deleted", value: count("Deleted") },
      ]}
    />
  );
}
