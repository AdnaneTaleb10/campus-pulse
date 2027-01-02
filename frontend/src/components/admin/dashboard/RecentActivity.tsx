import type { ActivityLog } from "../../../types/api";
import StatusBadge from "../shared/StatusBadge";

export default function RecentActivity({ logs }: { logs: ActivityLog[] }) {
  if (logs.length === 0) {
    return <p className="text-sm text-slate-600">Nothing has happened yet.</p>;
  }

  return (
    <ul className="divide-y divide-slate-200">
      {logs.map((log) => (
        <li
          key={log.id}
          className="grid gap-x-4 gap-y-1.5 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-[6rem_1fr_auto]"
        >
          <span>
            <StatusBadge status={log.action} />
          </span>
          <div className="min-w-0">
            <p className="text-slate-800">{log.description}</p>
            <p className="mt-0.5 text-sm text-slate-500">
              {log.actorName}, {log.actorRole}
            </p>
          </div>
          <time
            dateTime={log.createdAt}
            className="text-sm text-slate-500 sm:text-right"
          >
            {new Date(log.createdAt).toLocaleString([], {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </time>
        </li>
      ))}
    </ul>
  );
}
