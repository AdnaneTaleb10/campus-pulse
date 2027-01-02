import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  ClipboardList,
  MessageSquare,
  Settings,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import type { AdminUser } from "../../../layouts/admin/AdminLayout";
import { initialNotifications } from "../../../data/notificationsData";
import { useLocalData } from "../../../data/localStore";
import type {
  Notification,
  NotificationType,
} from "../../../types/notification";

const typeConfig: Record<
  NotificationType,
  {
    icon: typeof ClipboardList;
    color: string;
    label: string;
  }
> = {
  application: {
    icon: ClipboardList,
    color: "bg-indigo-50 text-indigo-600",
    label: "Application",
  },
  inquiry: {
    icon: MessageSquare,
    color: "bg-amber-50 text-amber-600",
    label: "Inquiry",
  },
  system: {
    icon: Settings,
    color: "bg-slate-100 text-slate-600",
    label: "System",
  },
};

type Props = {
  user: AdminUser;
};

function formatDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Unknown date";
  }

  return value.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotificationPopover({ user }: Props) {
  const [notifications, setNotifications] = useLocalData<Notification[]>(
    "notifications",
    initialNotifications,
  );

  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const visibleNotifications = useMemo(() => {
    if (user.role !== "Department Manager") {
      return notifications;
    }

    return notifications.filter(
      (notification) => notification.departmentId === user.departmentId,
    );
  }, [notifications, user.departmentId, user.role]);

  const recentNotifications = useMemo(() => {
    return [...visibleNotifications]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 4);
  }, [visibleNotifications]);

  const unreadCount = visibleNotifications.filter(
    (notification) => !notification.read,
  ).length;

  const handleReadNotification = (id: number) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleViewAll = () => {
    setIsOpen(false);
    navigate("/admin/activity-logs");
  };

  return (
    <div className="relative" ref={popoverRef}>
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        title="Notifications"
        aria-label="Notifications"
        aria-expanded={isOpen}
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition ${
          isOpen
            ? "border-indigo-200 bg-indigo-50 text-indigo-600"
            : "border-slate-200 bg-white text-slate-500 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
        }`}
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed right-4 top-22 z-100 w-87.5 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:right-6 sm:w-97.5">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Notifications
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Your latest updates
              </p>
            </div>

            {unreadCount > 0 && (
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600">
                {unreadCount} unread
              </span>
            )}
          </div>

          <div className="max-h-95 overflow-y-auto">
            {recentNotifications.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Bell size={28} className="mx-auto text-slate-300" />
                <p className="mt-3 text-sm font-medium text-slate-600">
                  No notifications yet
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  New updates will appear here.
                </p>
              </div>
            ) : (
              recentNotifications.map((notification) => {
                const config = typeConfig[notification.type];
                const Icon = config.icon;

                return (
                  <button
                    type="button"
                    key={notification.id}
                    onClick={() => handleReadNotification(notification.id)}
                    className={`flex w-full gap-3 border-b border-slate-100 px-5 py-4 text-left transition hover:bg-slate-50 ${
                      !notification.read ? "bg-indigo-50/30" : "bg-white"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.color}`}
                    >
                      <Icon size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4
                          className={`text-sm ${
                            notification.read
                              ? "font-medium text-slate-700"
                              : "font-bold text-slate-900"
                          }`}
                        >
                          {notification.title}
                        </h4>

                        {!notification.read && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                        )}
                      </div>

                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                        {notification.message}
                      </p>

                      <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                        <span>{config.label}</span>
                        <span>•</span>
                        <span>{formatDate(notification.createdAt)}</span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {visibleNotifications.length > 0 && (
            <button
              type="button"
              onClick={handleViewAll}
              className="flex w-full items-center justify-center gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
            >
              View All
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
