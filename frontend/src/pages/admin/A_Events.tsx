import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useOutletContext, useSearchParams } from "react-router-dom";

import EventStats from "../../components/admin/a_events/EventStats";
import EventModal from "../../components/admin/a_events/EventModal";
import EventsTable from "../../components/admin/a_events/EventsTable.tsx";
import ActionDialog from "../../components/admin/shared/ActionDialog";

import type { AdminUser } from "../../context/auth";
import { api, errorMessage, useApi } from "../../api/client";
import type {
  ClubEvent,
  Department,
  EventInput,
  EventStatus,
} from "../../types/api";
import LoadState from "../../components/shared/LoadState";
import Toast from "../../components/shared/Toast";

type Filter = "all" | EventStatus;

export default function Events() {
  const user = useOutletContext<AdminUser>();
  // HR has no access to events; the layout redirects them away.
  const eventsRequest = useApi<ClubEvent[]>("/admin/events");
  const departmentsRequest = useApi<Department[]>("/admin/departments");
  const allEvents = eventsRequest.data ?? [];
  const departments = departmentsRequest.data ?? [];

  const [searchParams] = useSearchParams();

  const requestedDepartmentId = searchParams.has("departmentId")
    ? Number(searchParams.get("departmentId"))
    : null;

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ClubEvent | null>(null);
  const [eventToDelete, setEventToDelete] = useState<ClubEvent | null>(null);
  const [success, setSuccess] = useState("");
  const [failure, setFailure] = useState("");

  const isClubLeader = user.role === "Club Leader";
  const isDepartmentManager = user.role === "Department Manager";

  const canChooseDepartment = isClubLeader;

  const hasDepartment = user.departmentId !== null;

  // Un Department Manager sees only the events of their department.
  const departmentEvents = allEvents.filter((event) => {
    // Respecter d'abord les permissions du rôle
    if (isDepartmentManager) {
      if (
        user.departmentId === null ||
        event.department_id !== user.departmentId
      ) {
        return false;
      }
    }

    // Appliquer ensuite le département demandé depuis la fiche
    if (
      requestedDepartmentId !== null &&
      event.department_id !== requestedDepartmentId
    ) {
      return false;
    }

    return true;
  });

  const visibleEvents = useMemo(() => {
    return departmentEvents.filter((event) => {
      const matchesSearch = `${event.title} ${event.category} ${event.location}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter = filter === "all" || event.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [departmentEvents, search, filter]);

  function openCreateModal() {
    setEditingEvent(null);
    setIsModalOpen(true);
  }

  function openEditModal(event: ClubEvent) {
    if (!canManageEvent(event)) return;

    setEditingEvent(event);
    setIsModalOpen(true);
  }

  function canManageEvent(event: ClubEvent) {
    if (isClubLeader) return true;

    return (
      isDepartmentManager &&
      user.departmentId !== null &&
      event.department_id === user.departmentId
    );
  }

  async function handleSave(data: EventInput) {
    // Always enforce the department scope for Department Managers.
    const safeData = isDepartmentManager
      ? { ...data, department_id: user.departmentId }
      : data;

    if (editingEvent && !canManageEvent(editingEvent)) return;
    if (!editingEvent && isDepartmentManager && !hasDepartment) return;

    await api(
      editingEvent ? `/admin/events/${editingEvent.id}` : "/admin/events",
      { method: editingEvent ? "PUT" : "POST", body: safeData },
    );

    setSuccess(
      editingEvent
        ? "Event updated successfully."
        : "Event created successfully.",
    );
    setIsModalOpen(false);
    setEditingEvent(null);
  }

  async function deleteEvent(event: ClubEvent) {
    try {
      await api(`/admin/events/${event.id}`, { method: "DELETE" });
      setSuccess("Event deleted successfully.");
    } catch (err) {
      setFailure(errorMessage(err));
    }
  }

  function handleDelete(event: ClubEvent) {
    if (!canManageEvent(event)) return;
    setEventToDelete(event);
  }

  function handleEdit(event: ClubEvent) {
    openEditModal(event);
  }

  if (isDepartmentManager && !hasDepartment) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
        <h2 className="font-semibold text-amber-800">
          Department not assigned
        </h2>

        <p className="mt-2 text-sm text-amber-700">
          Your account is not associated with a department. You cannot manage
          events until a department is assigned.
        </p>
      </div>
    );
  }

  if (!eventsRequest.data || !departmentsRequest.data) {
    return (
      <LoadState
        error={eventsRequest.error || departmentsRequest.error}
        onRetry={() => {
          eventsRequest.reload();
          departmentsRequest.reload();
        }}
      />
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Events Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Create, update and manage club events.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={19} />
          Add Event
        </button>
      </div>

      <EventStats events={departmentEvents} />

      <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 md:w-80">
          <Search size={19} className="text-gray-400" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events..."
            className="w-full text-sm outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "All Events"],
              ["upcoming", "Upcoming"],
              ["ongoing", "Ongoing"],
              ["completed", "Completed"],
              ["cancelled", "Cancelled"],
            ] as [Filter, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === value
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <EventsTable
        events={visibleEvents}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {isModalOpen && (
        <EventModal
          event={editingEvent}
          departments={departments}
          departmentId={user.departmentId}
          canChooseDepartment={canChooseDepartment}
          onClose={() => {
            setIsModalOpen(false);
            setEditingEvent(null);
          }}
          onSave={handleSave}
        />
      )}

      {eventToDelete && (
        <ActionDialog
          title="Delete event?"
          message={`Are you sure you want to delete “${eventToDelete.title}”? This action cannot be undone.`}
          confirmLabel="Delete event"
          variant="danger"
          onClose={() => setEventToDelete(null)}
          onConfirm={() => deleteEvent(eventToDelete)}
        />
      )}

      <Toast message={success} onClose={() => setSuccess("")} />

      {failure && (
        <ActionDialog
          title="Action failed"
          message={failure}
          onClose={() => setFailure("")}
        />
      )}
    </div>
  );
}
