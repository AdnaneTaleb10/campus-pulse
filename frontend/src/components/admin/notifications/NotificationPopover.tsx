import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bell,
  ClipboardList,
  MessageSquare,
  Settings,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { DATA_CHANGED } from "../../../api/client";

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

async function request<T>(path: string, method = "GET"): Promise<T> {
  const response = await fetch(`/api/admin/notifications${path}`, {
    method,
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to load notifications.");
  }

  return data;
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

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

export default function NotificationPopover() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // The server returns only what this user may see, newest first.
  const loadNotifications = useCallback(
    () =>
      request<Notification[]>("")
        .then((data) => {
          setNotifications(data);
          setError("");
        })
        .catch((err) => setError(errorMessage(err)))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    loadNotifications();

    window.addEventListener(DATA_CHANGED, loadNotifications);
    return () => window.removeEventListener(DATA_CHANGED, loadNotifications);
  }, [loadNotifications]);

  const recentNotifications = notifications.slice(0, 4);

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const togglePopover = () => {
    if (!isOpen) loadNotifications();
    setIsOpen(!isOpen);
  };

  const handleReadNotification = async (id: number) => {
    if (notifications.find((item) => item.id === id)?.read) return;

    try {
      await request(`/${id}/read`, "PATCH");
      setNotifications((current) =>
        current.map((item) =>
          item.id === id ? { ...item, read: true } : item,
        ),
      );
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleReadAll = async () => {
    try {
      await request("/read-all", "PATCH");
      await loadNotifications();
    } catch (err) {
      setError(errorMessage(err));
    }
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
        onClick={togglePopover}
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
              <div className="flex flex-col items-end gap-1.5">
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600">
                  {unreadCount} unread
                </span>
                <button
                  type="button"
                  onClick={handleReadAll}
                  className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                >
                  Mark all as read
                </button>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 border-b border-red-100 bg-red-50 px-5 py-3 text-xs text-red-600"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => loadNotifications()}
                className="shrink-0 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          <div className="max-h-95 overflow-y-auto">
            {loading ? (
              <p className="px-5 py-10 text-center text-sm text-slate-500">
                Loading notifications...
              </p>
            ) : recentNotifications.length === 0 ? (
              // The error banner above already explains a failed load.
              !error && (
                <div className="px-5 py-10 text-center">
                  <Bell size={28} className="mx-auto text-slate-300" />
                  <p className="mt-3 text-sm font-medium text-slate-600">
                    No notifications yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    New updates will appear here.
                  </p>
                </div>
              )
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

          {notifications.length > 0 && (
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
