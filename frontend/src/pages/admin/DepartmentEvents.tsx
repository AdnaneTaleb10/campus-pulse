import { CalendarDays } from "lucide-react";
import {
  Link,
  Navigate,
  useOutletContext,
  useParams,
} from "react-router-dom";

import type { AdminUser } from "../../context/auth";
import { useApi } from "../../api/client";
import type { ClubEvent, Department } from "../../types/api";
import engineering from "../../assets/images/site/engineering.webp";
import AdminEventCard from "../../components/admin/a_events/AdminEventCard";
import AdminPage from "../../components/admin/shared/AdminPage";
import EmptyState from "../../components/admin/shared/EmptyState";
import StatStrip from "../../components/admin/shared/StatStrip";
import { buttonAccent, card } from "../../components/admin/shared/styles";
import { departmentCover } from "../../components/client/covers";
import LoadState from "../../components/shared/LoadState";

export default function DepartmentEvents() {
  const user = useOutletContext<AdminUser>();
  const { id } = useParams();

  const departmentId = Number(id);
  const departmentsRequest = useApi<Department[]>("/admin/departments");
  const eventsRequest = useApi<ClubEvent[]>(
    user.role === "HR" ? null : "/admin/events",
  );
  const departments = departmentsRequest.data ?? [];
  const events = eventsRequest.data ?? [];

  // HR must not access this page.
  if (user.role === "HR") {
    return <Navigate to="/admin/departments" replace />;
  }

  const department = departments.find((item) => item.id === departmentId);

  // Department Managers can access only their own department.
  if (
    user.role === "Department Manager" &&
    user.departmentId !== departmentId
  ) {
    return (
      <Navigate
        to={
          user.departmentId !== null
            ? `/admin/departments/${user.departmentId}/events`
            : "/admin/departments"
        }
        replace
      />
    );
  }

  if (!departmentsRequest.data || !eventsRequest.data) {
    return (
      <LoadState
        error={departmentsRequest.error || eventsRequest.error}
        onRetry={() => {
          departmentsRequest.reload();
          eventsRequest.reload();
        }}
      />
    );
  }

  if (!department) {
    return (
      <AdminPage
        title="Department not found"
        image={engineering}
        intro="It may have been deleted."
        back={{ to: "/admin/departments", label: "All departments" }}
      >
        {null}
      </AdminPage>
    );
  }

  const departmentEvents = events
    .filter((event) => event.department_id === department.id)
    .sort(
      (a, b) =>
        new Date(a.event_date).getTime() - new Date(b.event_date).getTime(),
    );

  const upcomingCount = departmentEvents.filter(
    (event) => event.status === "upcoming",
  ).length;

  return (
    <AdminPage
      title={`${department.name} events`}
      image={departmentCover(department.name, department.description)}
      intro={department.description || "Events organised by this department."}
      back={{
        to: `/admin/departments/${department.id}`,
        label: department.name,
      }}
      action={
        <Link to="/admin/events" className={buttonAccent}>
          Manage events
        </Link>
      }
      stats={
        <StatStrip
          stats={[
            { label: "events", value: departmentEvents.length },
            { label: "upcoming", value: upcomingCount },
          ]}
        />
      }
    >
      {departmentEvents.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={CalendarDays}
            title="No events yet"
            text="Events created for this department will appear here."
          />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {departmentEvents.map((event) => (
            <AdminEventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </AdminPage>
  );
}
