import { Link, useOutletContext } from "react-router-dom";
import {
  Users,
  CalendarDays,
  ClipboardList,
  Building2,
  ArrowRight,
} from "lucide-react";

import type { AdminUser } from "../../context/auth";
import StatCard from "../../components/admin/dashboard/StatCard";
import RecentActivity from "../../components/admin/dashboard/RecentActivity";
import type { ActivityItem } from "../../components/admin/dashboard/RecentActivity";

import { useApi } from "../../api/client";
import type { ActivityLog, DashboardStats, Department } from "../../types/api";
import LoadState from "../../components/shared/LoadState";

export default function Dashboard() {
  const user = useOutletContext<AdminUser>();

  const isManager = user.role === "Department Manager";

  const statsRequest = useApi<DashboardStats>("/admin/dashboard");
  // The server already limits a manager's logs to their department.
  const logsRequest = useApi<ActivityLog[]>("/admin/activity-logs");
  // Managers only get their own department from the admin API.
  const departmentsRequest = useApi<Department[]>(
    isManager ? "/departments" : null,
  );

  const stats = statsRequest.data;
  const requests = [statsRequest, logsRequest, departmentsRequest];

  if (!stats || !logsRequest.data || (isManager && !departmentsRequest.data)) {
    return (
      <LoadState
        error={requests.find((request) => request.error)?.error ?? ""}
        onRetry={() => requests.forEach((request) => request.reload())}
      />
    );
  }

  const otherDepartments = (departmentsRequest.data ?? []).filter(
    (department) => department.id !== user.departmentId,
  );

  // Already sorted newest first.
  const activities: ActivityItem[] = logsRequest.data
    .slice(0, 3)
    .map((activity) => ({
      id: String(activity.id),
      title: `${activity.action} ${activity.target}`,
      description: activity.description,
      date: activity.createdAt,
      type: activity.target.toLowerCase().includes("member")
        ? "member"
        : activity.target.toLowerCase().includes("event")
          ? "event"
          : "application",
    }));

  const greeting =
    user.role === "Club Leader"
      ? "Welcome back, Club Leader!"
      : user.role === "HR"
        ? "Welcome back, HR Manager!"
        : "Welcome back, Department Manager!";

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Welcome section */}
      <section>
        <div>
          <p className="text-sm font-semibold text-indigo-600">
            CAMPUSPULSE / OVERVIEW
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {greeting}
          </h1>

          <p className="mt-2 text-slate-500">
            Here is what's happening in your workspace today.
          </p>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">Statistics</h2>

          <p className="mt-1 text-sm text-slate-500">
            {isManager
              ? "Statistics for your department."
              : "Key indicators of your workspace."}
          </p>
        </div>

        <div
          className={`grid gap-5 sm:grid-cols-2 ${
            isManager ? "xl:grid-cols-3" : "xl:grid-cols-4"
          }`}
        >
          <StatCard
            title="Total Members"
            value={stats.members}
            description={
              isManager ? "Members in your department" : "Registered members"
            }
            icon={<Users size={23} />}
            color="indigo"
          />

          {user.role !== "HR" && (
            <StatCard
              title="Total Events"
              value={stats.events}
              description={
                isManager
                  ? "Events in your department"
                  : "Events in your workspace"
              }
              icon={<CalendarDays size={23} />}
              color="violet"
            />
          )}

          {!isManager && (
            <StatCard
              title="Pending Applications"
              value={stats.pendingApplications}
              description="Applications awaiting review"
              icon={<ClipboardList size={23} />}
              color="amber"
            />
          )}

          <StatCard
            title={isManager ? "Other Departments" : "Departments"}
            value={isManager ? otherDepartments.length : stats.departments}
            description={
              isManager
                ? "Departments outside your department"
                : "Departments in your club"
            }
            icon={<Building2 size={23} />}
            color="emerald"
          />
        </div>
      </section>

      {/* Current Activity */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">Summary</h2>
          <p className="mt-1 text-sm text-slate-500">
            Recent actions in your workspace.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <RecentActivity activities={activities} />

          <div className="mt-6 border-t border-slate-100 pt-5">
            <Link
              to="/admin/activity-logs"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-600 transition hover:border-indigo-200 hover:bg-indigo-100"
            >
              View More
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
