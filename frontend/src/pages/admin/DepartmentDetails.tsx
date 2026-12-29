
import {
    useNavigate,
    useOutletContext,
    useParams,
    Navigate,
} from "react-router-dom";
import { useState } from "react";

import {
    ArrowLeft,
    Building2,
    Users,
    CalendarDays,
    UserRound,
    Mail,
    MapPin,
    Clock,
    CheckCircle2,
    Circle,
    CalendarCheck,
    BriefcaseBusiness,
    Pencil,
} from "lucide-react";

import type { AdminUser } from "../../layouts/admin/AdminLayout";

import {
    initialDepartments,
    type Department,
} from "../../data/departmentsData";
import { initialMembers, type Member } from "../../data/ membersData";
import { appendActivity, useLocalData } from "../../data/localStore";
import { useEvents } from "../../data/eventsData";
import { initialUsers, managerUserForDepartment, memberIsManager, ROLE_ID, type UserRecord } from "../../data/usersData";

export default function DepartmentDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const user = useOutletContext<AdminUser>();
    const events = useEvents();
    const [departments] = useLocalData<Department[]>("departments", initialDepartments);
    const [allMembers] = useLocalData<Member[]>("members", initialMembers);
    const [users, setUsers] = useLocalData<UserRecord[]>("users", initialUsers);
    const [changingManager, setChangingManager] = useState(false);
    const [newManagerId, setNewManagerId] = useState("");

    const departmentId = Number(id);

    const department = departments.find(
        (item) => item.id === departmentId
    );

    const managerUser = department ? managerUserForDepartment(users, department.id) : undefined;
    const departmentManager = allMembers.find((member) => member.id === managerUser?.memberId);
    const canChangeManager = user.role === "Club Leader" || user.role === "HR";

    // Department Manager can only access their own department.
    if (
        user.role === "Department Manager" &&
        user.departmentId !== departmentId
    ) {
        return (
            <Navigate
                to={
                    user.departmentId
                        ? `/admin/departments/${user.departmentId}`
                        : "/admin/dashboard"
                }
                replace
            />
        );
    }

    if (!department) {
        return (
            <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <Building2
                    className="mx-auto text-slate-300"
                    size={42}
                />

                <h1 className="mt-4 text-xl font-bold text-slate-900">
                    Department not found
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    The department you are looking for does not exist.
                </p>

                <button
                    onClick={() => navigate("/admin/departments")}
                    className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                    Back to Departments
                </button>
            </div>
        );
    }

    const departmentMembers = allMembers.filter((member) => member.departmentId === department.id);

    const departmentEvents = events
        .filter((event) => event.departmentId === department.id)
        .sort(
            (a, b) =>
                new Date(a.eventDate).getTime() -
                new Date(b.eventDate).getTime()
        );

    const activeMembers = departmentMembers.filter(
        (member) => member.status === "active"
    ).length;

    const upcomingEvents = departmentEvents.filter(
        (event) => event.status === "upcoming"
    ).length;

    function saveManagerChange() {
        if (!canChangeManager || !department || !newManagerId) return;
        const replacementId = Number(newManagerId);
        const replacement = allMembers.find((member) => member.id === replacementId && !memberIsManager(users, member.id) && member.departmentId === department.id);
        if (!replacement) return;
        const usernameBase = replacement.email.split("@")[0].toLowerCase().replace(/[^a-z0-9.]/g, ".");
        const usernames = new Set(users.map((account) => account.username));
        let username = usernameBase;
        let suffix = 2;
        while (usernames.has(username)) username = `${usernameBase}${suffix++}`;
        const priorAccount = users.find((account) => account.memberId === replacement.id);
        const nextUserId = Math.max(0, ...users.map((account) => account.id)) + 1;
        const updatedUsers = users.map((account) => {
            if (account.id === managerUser?.id) return { ...account, isActive: false };
            if (account.id === priorAccount?.id) return { ...account, roleId: ROLE_ID.departmentManager, departmentId: department.id, isActive: true };
            return account;
        });
        setUsers(priorAccount ? updatedUsers : [...updatedUsers, {
            id: nextUserId, username, passwordHash: "demo-only", roleId: ROLE_ID.departmentManager,
            memberId: replacement.id, departmentId: department.id, isActive: true, createdAt: new Date().toISOString(),
        }]);
        appendActivity({ actorName: user.username, actorRole: user.role, action: "Updated", target: `Department ${department.name}`, description: `Changed department manager to ${replacement.fullName}.`, departmentId: department.id, departmentName: department.name });
        setChangingManager(false);
        setNewManagerId("");
    }

    return (
        <div className="mx-auto max-w-7xl space-y-8">
            {/* Page heading */}
            <section>
                <button
                    onClick={() => navigate("/admin/departments")}
                    className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
                >
                    <ArrowLeft size={17} />
                    Back to Departments
                </button>

                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                            CAMPUSPULSE / ORGANIZATION / DEPARTMENT
                        </p>

                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                            {department.name}
                        </h1>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                            Overview, members and activities of the{" "}
                            {department.name} department.
                        </p>
                    </div>

                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                        <CheckCircle2 size={16} />
                        Department
                    </span>
                </div>
            </section>

            {/* Department profile */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:p-8">
                    <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                            <Building2 size={29} />
                        </div>

                        <div>
                            <p className="text-sm font-medium text-indigo-100">
                                Department profile
                            </p>

                            <h2 className="mt-1 text-2xl font-bold">
                                {department.name}
                            </h2>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100">
                                {department.description ||
                                    "No description has been provided for this department."}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Manager */}
                    <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                            <UserRound size={20} />
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                Department Manager
                            </p>

                            <p className="mt-1 font-semibold text-slate-800">
                                {departmentManager?.fullName ?? "Not assigned"}
                            </p>

                            {canChangeManager && !changingManager && <button onClick={() => { setChangingManager(true); setNewManagerId(""); }} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"><Pencil size={13} /> Change manager</button>}
                            {canChangeManager && changingManager && <div className="mt-2 flex flex-wrap gap-2"><select value={newManagerId} onChange={(event) => setNewManagerId(event.target.value)} className="max-w-48 rounded-lg border border-slate-200 px-2 py-1 text-xs"><option value="">Select a department member</option>{allMembers.filter((member) => member.departmentId === department.id && !memberIsManager(users, member.id)).map((member) => <option key={member.id} value={member.id}>{member.fullName}</option>)}</select><button onClick={saveManagerChange} disabled={!newManagerId} className="rounded-lg bg-indigo-600 px-2 py-1 text-xs font-semibold text-white disabled:opacity-50">Save</button><button onClick={() => setChangingManager(false)} className="rounded-lg border border-slate-200 px-2 py-1 text-xs">Cancel</button></div>}
                        </div>
                    </div>

                    {/* Members */}
                    <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                            <Users size={20} />
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                Department Members
                            </p>

                            <p className="mt-1 font-semibold text-slate-800">
                                {departmentMembers.length} members
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                {activeMembers} active members
                            </p>
                        </div>
                    </div>

                    {/* Events */}
                    <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                            <CalendarDays size={20} />
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                Department Events
                            </p>

                            <p className="mt-1 font-semibold text-slate-800">
                                {departmentEvents.length} events
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                {upcomingEvents} upcoming events
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Statistics */}
            <section className="grid gap-5 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-500">
                            Total Members
                        </p>
                        <Users className="text-indigo-500" size={21} />
                    </div>

                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {departmentMembers.length}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                        Registered in this department
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-500">
                            Active Members
                        </p>
                        <CheckCircle2 className="text-emerald-500" size={21} />
                    </div>

                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {activeMembers}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                        Currently active
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-500">
                            Upcoming Events
                        </p>
                        <CalendarCheck className="text-violet-500" size={21} />
                    </div>

                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {upcomingEvents}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                        Planned activities
                    </p>
                </div>
            </section>

            {/* Department Events */}
            {user.role !== "HR" && (
                <section className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Department Events
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Events organized by this department.
                            </p>
                        </div>

                        <button
                            onClick={() =>
                                navigate(
                                    `/admin/events?departmentId=${department.id}`
                                )
                            }
                            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                            View all events
                        </button>
                    </div>

                    {departmentEvents.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                            <CalendarDays
                                size={34}
                                className="mx-auto text-slate-300"
                            />

                            <p className="mt-3 font-semibold text-slate-700">
                                No events yet
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                Events created for this department will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 lg:grid-cols-2">
                            {departmentEvents.map((event) => (
                                <article
                                    key={event.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                                                {event.category}
                                            </span>

                                            <h3 className="mt-3 font-bold text-slate-900">
                                                {event.title}
                                            </h3>
                                        </div>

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

                                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                                        {event.description ||
                                            "No description available."}
                                    </p>

                                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                                        <span className="flex items-center gap-1.5">
                                            <Clock size={14} />
                                            {new Date(
                                                event.eventDate
                                            ).toLocaleString()}
                                        </span>

                                        <span className="flex items-center gap-1.5">
                                            <MapPin size={14} />
                                            {event.location ||
                                                "Location not specified"}
                                        </span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* Department Members */}
            <section className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Department Members
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Members belonging to this department.
                        </p>
                    </div>

                    <button
                        onClick={() =>
                            navigate(
                                `/admin/members?departmentId=${department.id}`
                            )
                        }
                        className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                        View all members
                    </button>
                </div>

                {departmentMembers.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                        <Users
                            size={34}
                            className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 font-semibold text-slate-700">
                            No members yet
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            Members assigned to this department will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[600px] text-left">
                                <thead className="bg-slate-50">
                                <tr className="text-xs uppercase tracking-wide text-slate-500">
                                    <th className="px-6 py-4 font-semibold">
                                        Member
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Email
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Joined
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Status
                                    </th>
                                </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                {departmentMembers.map((member) => (
                                    <tr
                                        key={member.id}
                                        className="hover:bg-slate-50"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
                                                    {member.fullName.charAt(0)}
                                                </div>

                                                <span className="text-sm font-semibold text-slate-800">
                                                        {member.fullName}
                                                    </span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-slate-500">
                                                <span className="flex items-center gap-2">
                                                    <Mail size={14} />
                                                    {member.email}
                                                </span>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {new Date(
                                                member.joinedAt
                                            ).toLocaleDateString()}
                                        </td>

                                        <td className="px-6 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                                        member.status === "active"
                                                            ? "bg-emerald-50 text-emerald-700"
                                                            : "bg-slate-100 text-slate-600"
                                                    }`}
                                                >
                                                    {member.status === "active" ? (
                                                        <CheckCircle2 size={13} />
                                                    ) : (
                                                        <Circle size={13} />
                                                    )}

                                                    {member.status}
                                                </span>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </section>

            {/* Additional information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                        <BriefcaseBusiness size={20} />
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Department information
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Department ID: {department.id}
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
