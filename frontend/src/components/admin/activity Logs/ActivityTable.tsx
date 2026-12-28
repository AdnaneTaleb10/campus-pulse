
import {
    Activity,
    UserRound,
} from "lucide-react";

import type { ActivityLog } from "../../../data/activityLogsData";

type Props = {
    logs: ActivityLog[];
};

function ActionBadge({ action }: { action: ActivityLog["action"] }) {
    const styles: Record<ActivityLog["action"], string> = {
        Created: "bg-green-50 text-green-700",
        Updated: "bg-amber-50 text-amber-700",
        Deleted: "bg-red-50 text-red-700",
        Published: "bg-indigo-50 text-indigo-700",
        Unpublished: "bg-gray-100 text-gray-700",
        Accepted: "bg-emerald-50 text-emerald-700",
        Rejected: "bg-rose-50 text-rose-700",
        Replied: "bg-violet-50 text-violet-700",
    };

    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[action]}`}
        >
            {action}
        </span>
    );
}

export default function ActivityTable({ logs }: Props) {
    return (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-6 py-5">
                <div className="flex items-center gap-2">
                    <Activity size={19} className="text-indigo-600" />

                    <h2 className="font-semibold text-gray-900">
                        Activity History
                    </h2>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                    A read-only history of important back-office actions.
                </p>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                        <th className="px-6 py-4 font-semibold">Actor</th>
                        <th className="px-6 py-4 font-semibold">Action</th>
                        <th className="px-6 py-4 font-semibold">Target</th>
                        <th className="px-6 py-4 font-semibold">Department</th>
                        <th className="px-6 py-4 font-semibold">Date & Time</th>
                    </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                    {logs.map((log) => (
                        <tr
                            key={log.id}
                            className="transition hover:bg-gray-50"
                        >
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                                        <UserRound size={17} />
                                    </div>

                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            {log.actorName}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {log.actorRole}
                                        </p>
                                    </div>
                                </div>
                            </td>

                            <td className="px-6 py-4">
                                <ActionBadge action={log.action} />
                            </td>

                            <td className="px-6 py-4">
                                <p className="font-medium text-gray-900">
                                    {log.target}
                                </p>

                                <p className="mt-1 max-w-xs text-xs text-gray-500">
                                    {log.description}
                                </p>
                            </td>

                            <td className="px-6 py-4 text-gray-600">
                                {log.departmentName || "Club-wide"}
                            </td>

                            <td className="px-6 py-4 text-gray-600">
                                <p>
                                    {new Date(log.createdAt).toLocaleDateString()}
                                </p>

                                <p className="mt-1 text-xs text-gray-400">
                                    {new Date(log.createdAt).toLocaleTimeString(
                                        [],
                                        {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        }
                                    )}
                                </p>
                            </td>
                        </tr>
                    ))}

                    {logs.length === 0 && (
                        <tr>
                            <td
                                colSpan={5}
                                className="px-6 py-12 text-center text-gray-500"
                            >
                                No activity logs found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <div className="border-t border-gray-100 px-6 py-4 text-xs text-gray-500">
                Showing {logs.length} activities
            </div>
        </div>
    );
}
