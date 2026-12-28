import { useEffect, useMemo, useState } from "react";
import { CheckCheck, Trash2, Bell } from "lucide-react";

import NotificationStats from "../../components/admin/notifications/NotificationStats";
import NotificationFilters, {
    type NotificationFilterType,
} from "../../components/admin/notifications/NotificationFilters";
import NotificationList from "../../components/admin/notifications/NotificationList";

import { initialNotifications } from "../../data/notificationsData.ts";

import type {
    Notification,
    NotificationType,
} from "../../types/notification";

const STORAGE_KEY = "campuspulse-admin-notifications";

function loadNotifications(): Notification[] {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            const parsed: unknown = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed as Notification[];
            }
        }
    } catch {
        console.error("Unable to load notifications.");
    }

    return initialNotifications;
}

export default function Notifications() {
    const [notifications, setNotifications] =
        useState<Notification[]>(loadNotifications);

    const [search, setSearch] = useState("");

    const [filter, setFilter] =
        useState<NotificationFilterType>("all");

    const [typeFilter, setTypeFilter] =
        useState<NotificationType | "all">("all");

    // Sauvegarde locale pour les tests frontend uniquement.
    useEffect(() => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(notifications)
        );
    }, [notifications]);

    // Filtrage des notifications
    const filteredNotifications = useMemo(() => {
        return notifications.filter((notification) => {
            const matchesSearch =
                notification.title
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                notification.message
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesReadStatus =
                filter === "all" ||
                (filter === "unread" && !notification.read) ||
                (filter === "read" && notification.read);

            const matchesType =
                typeFilter === "all" ||
                notification.type === typeFilter;

            return (
                matchesSearch &&
                matchesReadStatus &&
                matchesType
            );
        });
    }, [notifications, search, filter, typeFilter]);

    // Marquer une notification comme lue ou non lue
    const toggleRead = (id: number) => {
        setNotifications((current) =>
            current.map((notification) =>
                notification.id === id
                    ? {
                        ...notification,
                        read: !notification.read,
                    }
                    : notification
            )
        );
    };

    // Marquer toutes les notifications comme lues
    const markAllAsRead = () => {
        setNotifications((current) =>
            current.map((notification) => ({
                ...notification,
                read: true,
            }))
        );
    };

    // Supprimer une notification
    const deleteNotification = (id: number) => {
        setNotifications((current) =>
            current.filter((notification) => notification.id !== id)
        );
    };

    // Supprimer les notifications déjà lues
    const clearReadNotifications = () => {
        setNotifications((current) =>
            current.filter((notification) => !notification.read)
        );
    };

    const unreadCount = notifications.filter(
        (notification) => !notification.read
    ).length;

    const readCount = notifications.filter(
        (notification) => notification.read
    ).length;

    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <Bell size={22} />
                        </div>

                        <h1 className="text-2xl font-bold text-slate-900">
                            Notifications
                        </h1>
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                        View and manage your administrative notifications.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={markAllAsRead}
                        disabled={unreadCount === 0}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <CheckCheck size={17} />
                        Mark all as read
                    </button>

                    <button
                        type="button"
                        onClick={clearReadNotifications}
                        disabled={readCount === 0}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Trash2 size={17} />
                        Clear read
                    </button>
                </div>
            </div>

            {/* Statistics */}
            <NotificationStats notifications={notifications} />

            {/* Filters */}
            <NotificationFilters
                search={search}
                onSearchChange={setSearch}
                filter={filter}
                onFilterChange={setFilter}
                typeFilter={typeFilter}
                onTypeFilterChange={setTypeFilter}
            />

            {/* Notification list */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Notification history
                    </h2>

                    <span className="text-sm text-slate-500">
                        {filteredNotifications.length} results
                    </span>
                </div>

                <NotificationList
                    notifications={filteredNotifications}
                    onToggleRead={toggleRead}
                    onDelete={deleteNotification}
                />
            </div>
        </div>
    );
}