import {
    ArrowLeft,
    CalendarDays,
    Clock,
    MapPin,
    Users,
} from "lucide-react";
import {
    Navigate,
    useNavigate,
    useOutletContext,
    useParams,
} from "react-router-dom";

import type { AdminUser } from "../../layouts/admin/AdminLayout";
import { useEvents } from "../../data/eventsData";
import {
    initialDepartments,
    type Department,
} from "../../data/departmentsData";
import { useLocalData } from "../../data/localStore";

export default function DepartmentEvents() {
    const user = useOutletContext<AdminUser>();
    const navigate = useNavigate();
    const { id } = useParams();

    const departmentId = Number(id);
    const events = useEvents();
    const [departments] = useLocalData<Department[]>(
        "departments",
        initialDepartments
    );

    // HR must not access this page.
    if (user.role === "HR") {
        return <Navigate to="/admin/departments" replace />;
    }

    const department = departments.find(
        (item) => item.id === departmentId
    );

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

    if (!department) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <CalendarDays
                    size={36}
                    className="mx-auto text-slate-300"
                />
                <h1 className="mt-4 text-xl font-bold text-slate-900">
                    Department not found
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    The selected department does not exist.
                </p>
                <button
                    type="button"
                    onClick={() => navigate("/admin/departments")}
                    className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                    Back to Departments
                </button>
            </div>
        );
    }

    const departmentEvents = events
        .filter((event) => event.departmentId === department.id)
        .sort(
            (a, b) =>
                new Date(a.eventDate).getTime() -
                new Date(b.eventDate).getTime()
        );

    const upcomingCount = departmentEvents.filter(
        (event) => event.status === "upcoming"
    ).length;

    return (
        <div className="mx-auto max-w-7xl space-y-7">
            <button
                type="button"
                onClick={() => navigate("/admin/departments")}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
            >
                <ArrowLeft size={17} />
                Back to Departments
            </button>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:p-8">
                    <p className="text-sm font-medium text-indigo-100">
                        DEPARTMENT / EVENTS
                    </p>
                    <h1 className="mt-2 text-3xl font-bold">
                        {department.name} Events
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100">
                        {department.description || "Events organized by this department."}
                    </p>
                </div>

                <div className="grid gap-4 p-6 sm:grid-cols-2">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                            <CalendarDays size={21} />
                        </div>
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                Total Events
                            </p>
                            <p className="mt-1 text-xl font-bold text-slate-900">
                                {departmentEvents.length}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                            <Clock size={21} />
                        </div>
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                Upcoming Events
                            </p>
                            <p className="mt-1 text-xl font-bold text-slate-900">
                                {upcomingCount}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="space-y-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Events of {department.name}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Only events assigned to this department are displayed.
                        </p>
                    </div>

                </div>

                {departmentEvents.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                        <CalendarDays
                            size={36}
                            className="mx-auto text-slate-300"
                        />
                        <h3 className="mt-4 font-semibold text-slate-800">
                            No events yet
                        </h3>
                        <p className="mt-2 text-sm text-slate-500">
                            Events created for this department will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {departmentEvents.map((event) => (
                            <article
                                key={event.id}
                                className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                                        {event.category}
                                    </span>
                                    <span
                                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                                            event.status === "upcoming"
                                                ? "bg-blue-50 text-blue-700"
                                                : event.status === "ongoing"
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : event.status === "completed"
                                                        ? "bg-slate-100 text-slate-600"
                                                        : "bg-red-50 text-red-700"
                                        }`}
                                    >
                                        {event.status}
                                    </span>
                                </div>

                                <h3 className="mt-4 text-lg font-bold text-slate-900">
                                    {event.title}
                                </h3>

                                <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                                    {event.description || "No description available."}
                                </p>

                                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm text-slate-500">
                                    <div className="flex items-center gap-2">
                                        <CalendarDays
                                            size={16}
                                            className="shrink-0 text-indigo-500"
                                        />
                                        <span>
                                            {new Date(event.eventDate).toLocaleString()}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <MapPin
                                            size={16}
                                            className="shrink-0 text-indigo-500"
                                        />
                                        <span className="truncate">
                                            {event.location || "Location not specified"}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Users
                                            size={16}
                                            className="shrink-0 text-indigo-500"
                                        />
                                        <span>
                                            {event.capacity ?? "No"} capacity
                                        </span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}