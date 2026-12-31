
import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useOutletContext, useSearchParams } from "react-router-dom";

import EventStats from "../../components/admin/a_events/EventStats";
import EventModal from "../../components/admin/a_events/EventModal";
import EventsTable from "../../components/admin/a_events/EventsTable.tsx";
import ActionDialog from "../../components/admin/shared/ActionDialog";

import {
    addEvent,
    deleteEvent,
    updateEvent,
    useEvents,
    type ClubEvent,
    type EventStatus,
} from "../../data/eventsData";

import type { EventFormData } from "../../components/admin/a_events/EventForm";
import type { AdminUser } from "../../layouts/admin/AdminLayout";
import { initialDepartments } from "../../data/departmentsData";
import { appendActivity, useLocalData } from "../../data/localStore";

type Filter = "all" | EventStatus;

export default function Events() {
    const user = useOutletContext<AdminUser>();
    const allEvents = useEvents();
    const [departments] = useLocalData("departments", initialDepartments);

    const [searchParams] = useSearchParams();

    const requestedDepartmentId = searchParams.has("departmentId")
        ? Number(searchParams.get("departmentId"))
        : null;

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<Filter>("all");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] =
        useState<ClubEvent | null>(null);
    const [eventToDelete, setEventToDelete] = useState<ClubEvent | null>(null);

    const canManageAll =
        user.role === "Club Leader" || user.role === "HR";

    const isDepartmentManager =
        user.role === "Department Manager";

    const hasDepartment =
        user.departmentId !== null;

    const canChooseDepartment = canManageAll;

    // Un Department Manager sees only the events of their department.
    const departmentEvents = allEvents.filter((event) => {
        // Respecter d'abord les permissions du rôle
        if (isDepartmentManager) {
            if (
                user.departmentId === null ||
                event.departmentId !== user.departmentId
            ) {
                return false;
            }
        }

        // Appliquer ensuite le département demandé depuis la fiche
        if (
            requestedDepartmentId !== null &&
            event.departmentId !== requestedDepartmentId
        ) {
            return false;
        }

        return true;
    });

    const visibleEvents = useMemo(() => {
        return departmentEvents.filter((event) => {
            const matchesSearch =
                `${event.title} ${event.category} ${event.location}`
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesFilter =
                filter === "all" ||
                event.status === filter;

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
        if (canManageAll) return true;

        return (
            isDepartmentManager &&
            user.departmentId !== null &&
            event.departmentId === user.departmentId
        );
    }

    function handleSave(data: EventFormData) {
        // Always enforce the department scope for Department Managers.
        const safeData = isDepartmentManager
            ? { ...data, departmentId: user.departmentId! }
            : data;

        if (editingEvent) {
            if (!canManageEvent(editingEvent)) return;

            updateEvent(editingEvent.id, safeData);
            appendActivity({ actorName: user.username, actorRole: user.role, action: "Updated", target: `Event #${editingEvent.id}`, description: `Updated event ${safeData.title}.`, departmentId: safeData.departmentId, departmentName: departments.find((item) => item.id === safeData.departmentId)?.name ?? null });
        } else {
            if (!canManageAll && !hasDepartment) return;

            addEvent({
                ...safeData,
            }, user.id);
            appendActivity({ actorName: user.username, actorRole: user.role, action: "Created", target: `Event ${safeData.title}`, description: `Created event ${safeData.title}.`, departmentId: safeData.departmentId, departmentName: departments.find((item) => item.id === safeData.departmentId)?.name ?? null });
        }

        setIsModalOpen(false);
        setEditingEvent(null);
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
                    Your account is not associated with a department.
                    You cannot manage events until a department is assigned.
                </p>
            </div>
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
                departments={departments}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

            {isModalOpen && (
                <EventModal
                    event={editingEvent}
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
                    onConfirm={() => {
                        const event = eventToDelete;
                        deleteEvent(event.id);
                        appendActivity({ actorName: user.username, actorRole: user.role, action: "Deleted", target: `Event #${event.id}`, description: `Deleted event ${event.title}.`, departmentId: event.departmentId, departmentName: departments.find((item) => item.id === event.departmentId)?.name ?? null });
                        setEventToDelete(null);
                    }}
                />
            )}
        </div>
    );
}
