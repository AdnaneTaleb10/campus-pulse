import { Bell, Mail, MailOpen } from "lucide-react";
import type { Notification } from "../../../types/notification";

type Props = {
    notifications: Notification[];
};

export default function NotificationStats({ notifications }: Props) {
    const total = notifications.length;
    const unread = notifications.filter((item) => !item.read).length;
    const read = notifications.filter((item) => item.read).length;

    const stats = [
        {
            title: "Total Notifications",
            value: total,
            icon: Bell,
            color: "bg-indigo-50 text-indigo-600",
        },
        {
            title: "Unread",
            value: unread,
            icon: Mail,
            color: "bg-amber-50 text-amber-600",
        },
        {
            title: "Read",
            value: read,
            icon: MailOpen,
            color: "bg-emerald-50 text-emerald-600",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                    <div
                        key={stat.title}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">
                                    {stat.title}
                                </p>

                                <p className="mt-2 text-3xl font-bold text-slate-900">
                                    {stat.value}
                                </p>
                            </div>

                            <div className={`rounded-xl p-3 ${stat.color}`}>
                                <Icon size={23} />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}