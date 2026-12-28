import {
    Bell,
    ClipboardList,
    MessageSquare,
    Settings,
    Check,
    Trash2,
    Circle,
} from "lucide-react";

import type { Notification } from "../../../types/notification";

type Props = {
    notifications: Notification[];
    onToggleRead: (id: number) => void;
    onDelete: (id: number) => void;
};

const typeConfig = {
    application: {
        label: "Application",
        icon: ClipboardList,
        color: "bg-indigo-50 text-indigo-600",
    },
    inquiry: {
        label: "Inquiry",
        icon: MessageSquare,
        color: "bg-amber-50 text-amber-600",
    },
    system: {
        label: "System",
        icon: Settings,
        color: "bg-slate-100 text-slate-600",
    },
};

function formatDate(date: string) {
    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
        return "Unknown date";
    }

    return value.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function NotificationList({
                                             notifications,
                                             onToggleRead,
                                             onDelete,
                                         }: Props) {
    if (notifications.length === 0) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <Bell size={26} />
                </div>

                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                    No notifications found
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    There are no notifications matching your filters.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="divide-y divide-slate-100">
                {notifications.map((notification) => {
                    const config = typeConfig[notification.type];
                    const Icon = config.icon;

                    return (
                        <div
                            key={notification.id}
                            className={`flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start ${
                                !notification.read ? "bg-indigo-50/30" : ""
                            }`}
                        >
                            <div
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${config.color}`}
                            >
                                <Icon size={21} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3
                                        className={`text-sm ${
                                            notification.read
                                                ? "font-medium text-slate-700"
                                                : "font-bold text-slate-900"
                                        }`}
                                    >
                                        {notification.title}
                                    </h3>

                                    {!notification.read && (
                                        <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                                            Unread
                                        </span>
                                    )}
                                </div>

                                <p className="mt-1 text-sm leading-6 text-slate-500">
                                    {notification.message}
                                </p>

                                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                                    <span className="font-medium text-slate-500">
                                        {config.label}
                                    </span>

                                    <span>•</span>

                                    <span>{formatDate(notification.createdAt)}</span>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => onToggleRead(notification.id)}
                                    title={
                                        notification.read
                                            ? "Mark as unread"
                                            : "Mark as read"
                                    }
                                    className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                                >
                                    {notification.read ? (
                                        <Circle size={17} />
                                    ) : (
                                        <Check size={17} />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => onDelete(notification.id)}
                                    title="Delete notification"
                                    className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}