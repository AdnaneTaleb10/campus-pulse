
import {
    Activity,
    PlusCircle,
    Pencil,
    Trash2,
} from "lucide-react";

import type { ActivityLog } from "../../../data/activityLogsData";

type Props = {
    logs: ActivityLog[];
};

export default function ActivityStats({ logs }: Props) {
    const stats = [
        {
            label: "Total Activities",
            value: logs.length,
            icon: Activity,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
        },
        {
            label: "Created",
            value: logs.filter((log) => log.action === "Created").length,
            icon: PlusCircle,
            color: "text-green-600",
            bg: "bg-green-50",
        },
        {
            label: "Updated",
            value: logs.filter((log) => log.action === "Updated").length,
            icon: Pencil,
            color: "text-amber-600",
            bg: "bg-amber-50",
        },
        {
            label: "Deleted",
            value: logs.filter((log) => log.action === "Deleted").length,
            icon: Trash2,
            color: "text-red-600",
            bg: "bg-red-50",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                    <div
                        key={stat.label}
                        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    {stat.label}
                                </p>

                                <p className="mt-2 text-3xl font-bold text-gray-900">
                                    {stat.value}
                                </p>
                            </div>

                            <div className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                                <Icon size={23} />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
