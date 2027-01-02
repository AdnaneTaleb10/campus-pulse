import { Link, useOutletContext } from "react-router-dom";

import type { AdminUser } from "../../context/auth";
import team from "../../assets/images/site/team.webp";
import BarList from "../../components/admin/dashboard/BarList";
import NextEvents from "../../components/admin/dashboard/NextEvents";
import Panel from "../../components/admin/dashboard/Panel";
import RecentActivity from "../../components/admin/dashboard/RecentActivity";
import AdminPage from "../../components/admin/shared/AdminPage";
import StatStrip from "../../components/admin/shared/StatStrip";
import { buttonAccent } from "../../components/admin/shared/styles";

import { useApi } from "../../api/client";
import { formatDbDate, isCurrentEvent } from "../../api/format";
import type {
  ActivityLog,
  ApplicationStatus,
  ClubEvent,
  DashboardStats,
  Department,
  EventStatus,
  Member,
  MembershipApplication,
} from "../../types/api";
import LoadState from "../../components/shared/LoadState";

const EVENT_STATUSES: EventStatus[] = [
  "upcoming",
  "ongoing",
  "completed",
  "cancelled",
];

const APPLICATION_STATUSES: ApplicationStatus[] = [
  "pending",
  "accepted",
  "rejected",
];

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

function countByStatus<T extends string>(
  statuses: T[],
  items: { status: T }[],
) {
  return statuses.map((status) => ({
    label: capitalize(status),
    value: items.filter((item) => item.status === status).length,
  }));
}

export default function Dashboard() {
  const user = useOutletContext<AdminUser>();

  const isManager = user.role === "Department Manager";
  const isHR = user.role === "HR";

  // The server limits a manager's data to their department.
  const statsRequest = useApi<DashboardStats>("/admin/dashboard");
  const logsRequest = useApi<ActivityLog[]>("/admin/activity-logs");
  const membersRequest = useApi<Member[]>("/admin/members");
  const eventsRequest = useApi<ClubEvent[]>(isHR ? null : "/admin/events");
  const applicationsRequest = useApi<MembershipApplication[]>(
    isHR ? "/admin/applications" : null,
  );
  // Managers only get their own department from the admin API.
  const departmentsRequest = useApi<Department[]>(
    isManager ? "/departments" : "/admin/departments",
  );

  const requests = [
    statsRequest,
    logsRequest,
    membersRequest,
    eventsRequest,
    applicationsRequest,
    departmentsRequest,
  ];
  const stats = statsRequest.data;
  const logs = logsRequest.data;
  const members = membersRequest.data;
  const departments = departmentsRequest.data;
  const events = eventsRequest.data;
  const applications = applicationsRequest.data;

  if (
    !stats ||
    !logs ||
    !members ||
    !departments ||
    (isHR ? !applications : !events)
  ) {
    return (
      <LoadState
        error={requests.find((request) => request.error)?.error ?? ""}
        onRetry={() => requests.forEach((request) => request.reload())}
      />
    );
  }

  const department = departments.find(({ id }) => id === user.departmentId);
  const activeMembers = members.filter(
    (member) => member.status === "active",
  ).length;
  const pending = (applications ?? []).filter(
    (application) => application.status === "pending",
  );

  const memberBars = departments
    .map(({ id, name }) => ({
      label: name,
      value: members.filter((member) => member.department_id === id).length,
      to: `/admin/departments/${id}`,
    }))
    .sort((a, b) => b.value - a.value);

  return (
    <AdminPage
      title={`Welcome back, ${isHR ? "HR Manager" : user.role}!`}
      image={team}
      intro={
        isManager && department
          ? `What is happening in ${department.name}.`
          : "What is happening in the club today."
      }
      action={
        pending.length > 0 && (
          <Link to="/admin/applications" className={buttonAccent}>
            Review {pending.length}{" "}
            {pending.length === 1 ? "application" : "applications"}
          </Link>
        )
      }
      stats={
        <StatStrip
          stats={[
            {
              label: isManager ? "members in your department" : "members",
              value: stats.members,
              note: `${activeMembers} active`,
            },
            ...(isHR
              ? [
                  {
                    label: "pending applications",
                    value: stats.pendingApplications,
                    note: "waiting for a decision",
                  },
                ]
              : [
                  {
                    label: isManager ? "events in your department" : "events",
                    value: stats.events,
                    note: `${(events ?? []).filter(isCurrentEvent).length} coming up or under way`,
                  },
                ]),
            {
              label: isManager ? "other departments" : "departments",
              value: isManager
                ? departments.filter(({ id }) => id !== user.departmentId)
                    .length
                : stats.departments,
            },
          ]}
        />
      }
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {events && (
          <Panel
            title="Next on the calendar"
            link={{ to: "/admin/events", label: "All events" }}
          >
            <NextEvents events={events} />
          </Panel>
        )}

        {isHR && (
          <Panel
            title="Waiting for an answer"
            link={{ to: "/admin/applications", label: "All applications" }}
          >
            {pending.length === 0 ? (
              <p className="text-sm text-slate-600">
                Every application has been reviewed.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {pending.slice(0, 5).map((application) => (
                  <li
                    key={application.id}
                    className="flex items-baseline justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-dark">
                        {application.full_name}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {application.department_name ?? "No department"}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm text-slate-500">
                      {formatDbDate(application.submitted_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}

        {isManager ? (
          <Panel title="Events by status">
            <BarList bars={countByStatus(EVENT_STATUSES, events ?? [])} />
          </Panel>
        ) : (
          <Panel
            title="Members by department"
            link={{ to: "/admin/departments", label: "All departments" }}
          >
            <BarList bars={memberBars} />
          </Panel>
        )}
      </div>

      <div
        className={`grid gap-6 ${isManager ? "" : "lg:grid-cols-[1fr_1.9fr]"}`}
      >
        {!isManager && (
          <Panel title={isHR ? "Applications by status" : "Events by status"}>
            <BarList
              bars={
                isHR
                  ? countByStatus(APPLICATION_STATUSES, applications ?? [])
                  : countByStatus(EVENT_STATUSES, events ?? [])
              }
            />
          </Panel>
        )}

        <Panel
          title="Recent activity"
          link={{ to: "/admin/activity-logs", label: "Activity logs" }}
        >
          <RecentActivity logs={logs.slice(0, 5)} />
        </Panel>
      </div>
    </AdminPage>
  );
}
