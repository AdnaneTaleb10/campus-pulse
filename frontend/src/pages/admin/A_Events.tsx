import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useOutletContext, useSearchParams } from "react-router-dom";

import EventStats from "../../components/admin/a_events/EventStats";
import EventModal from "../../components/admin/a_events/EventModal";
import EventsTable from "../../components/admin/a_events/EventsTable.tsx";
import AccessNote from "../../components/admin/shared/AccessNote";
import ActionDialog from "../../components/admin/shared/ActionDialog";
import AdminPage from "../../components/admin/shared/AdminPage";
import FilterTabs from "../../components/admin/shared/FilterTabs";
import SearchInput from "../../components/admin/shared/SearchInput";
import { buttonAccent } from "../../components/admin/shared/styles";
import talk from "../../assets/images/site/talk.webp";

import type { AdminUser } from "../../context/auth";
import { api, errorMessage, useApi } from "../../api/client";
import type {
  ClubEvent,
  Department,
  EventInput,
  Undoable,
  EventStatus,
} from "../../types/api";
import LoadState from "../../components/shared/LoadState";
import { useToast } from "../../context/toast";

type Filter = "all" | EventStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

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
  const showToast = useToast();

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

    const { undo } = await api<Undoable>(
      editingEvent ? `/admin/events/${editingEvent.id}` : "/admin/events",
      { method: editingEvent ? "PUT" : "POST", body: safeData },
    );

    showToast(
      "success",
      // Only a cancellation comes with an undo offer.
      undo
        ? "Event cancelled. It is hidden from the public website."
        : editingEvent
          ? "Event updated successfully."
          : "Event created successfully.",
      undo,
    );
    setIsModalOpen(false);
    setEditingEvent(null);
  }

  async function deleteEvent(event: ClubEvent) {
    try {
      const { undo } = await api<Undoable>(`/admin/events/${event.id}`, {
        method: "DELETE",
      });
      showToast("success", "Event deleted successfully.", undo);
    } catch (err) {
      showToast("error", errorMessage(err));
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
      <AdminPage title="Events" image={talk}>
        <AccessNote title="Department not assigned">
          Your account is not associated with a department. You can't manage
          events until one is assigned.
        </AccessNote>
      </AdminPage>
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
    <AdminPage
      title="Events"
      image={talk}
      intro={
        isDepartmentManager
          ? "Plan and update the events of your department."
          : "Plan and update what the club organises."
      }
      action={
        <button
          type="button"
          onClick={openCreateModal}
          className={buttonAccent}
        >
          <Plus size={18} />
          Add event
        </button>
      }
      stats={<EventStats events={departmentEvents} />}
    >
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by title, category or place"
          label="Search events"
        />
        <FilterTabs
          value={filter}
          options={FILTERS}
          onChange={setFilter}
          label="Status"
        />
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
          message={`Are you sure you want to delete “${eventToDelete.title}”? You can undo this for a few seconds.`}
          confirmLabel="Delete event"
          variant="danger"
          onClose={() => setEventToDelete(null)}
          onConfirm={() => deleteEvent(eventToDelete)}
        />
      )}
    </AdminPage>
  );
}
