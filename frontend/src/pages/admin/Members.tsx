
import { useMemo, useState, type FormEvent } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import {
    Users,
    Plus,
    Search,
    Edit,
    Power,
    X,
    UserPlus,
    Building2,
    UserCheck,
    UserX,
    Trash2,
} from "lucide-react";

import type { AdminUser } from "../../layouts/admin/AdminLayout";
import { initialMembers, type MemberRole } from "../../data/ membersData.ts";
import { initialDepartments } from "../../data/departmentsData";

type MemberStatus = "active" | "inactive";

type MemberRecord = {
    id: number;
    fullName: string;
    email: string;
    phone: string | null;
    departmentId: number | null;
    role: MemberRole;
    status: MemberStatus;
    joinedAt: string;
};

type MemberFormData = Omit<MemberRecord, "id">;

const initialMemberRecords: MemberRecord[] = initialMembers.map((member) => ({
    id: member.id,
    fullName: member.fullName,
    email: member.email,
    phone: member.phone || null,
    departmentId: member.departmentId,
    role: member.role,
    status: member.status,
    joinedAt: member.joinedAt,
}));

type MemberDialogProps = {
    member: MemberRecord | null;
    onClose: () => void;
    onSave: (data: MemberFormData) => void;
};

function MemberDialog({ member, onClose, onSave }: MemberDialogProps) {
    const [formData, setFormData] = useState<MemberFormData>({
        fullName: member?.fullName ?? "",
        email: member?.email ?? "",
        phone: member?.phone ?? "",
        departmentId: member?.departmentId ?? null,
        role: member?.role ?? "Member",
        status: member?.status ?? "active",
        joinedAt: member?.joinedAt ?? new Date().toISOString().slice(0, 10),
    });

    const [error, setError] = useState("");

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!formData.fullName.trim() || !formData.email.trim()) {
            setError("Full name and email are required.");
            return;
        }

        if (!/\S+@\S+\.\S+/.test(formData.email)) {
            setError("Please enter a valid email address.");
            return;
        }

        if (!formData.departmentId) {
            setError("Please select a department.");
            return;
        }

        onSave({
            ...formData,
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
            phone: formData.phone?.trim() || null,
        });
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5">
            <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">
                            {member ? "Edit Member" : "Add New Member"}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Enter the member information below.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    {error && (
                        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Full Name *
                        </label>
                        <input
                            type="text"
                            value={formData.fullName}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    fullName: event.target.value,
                                })
                            }
                            placeholder="Enter full name"
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Email Address *
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    email: event.target.value,
                                })
                            }
                            placeholder="example@email.com"
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            value={formData.phone ?? ""}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    phone: event.target.value,
                                })
                            }
                            placeholder="Enter phone number"
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Department *
                        </label>
                        <select
                            value={formData.departmentId ?? ""}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    departmentId: event.target.value
                                        ? Number(event.target.value)
                                        : null,
                                })
                            }
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            required
                        >
                            <option value="">Select department</option>
                            {initialDepartments.map((department) => (
                                <option
                                    key={department.id}
                                    value={department.id}
                                >
                                    {department.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Member Role *
                        </label>
                        <select
                            value={formData.role}
                            onChange={(event) =>
                                setFormData({
                                    ...formData,
                                    role: event.target.value as MemberRole,
                                })
                            }
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            required
                        >
                            <option value="Member">Member</option>
                            <option value="Team Leader">Team Leader</option>
                            <option value="Volunteer">Volunteer</option>
                        </select>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                            {member ? "Save Changes" : "Add Member"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function Members() {
    const user = useOutletContext<AdminUser>();
    const [searchParams] = useSearchParams();

    const requestedDepartmentId = searchParams.has("departmentId")
        ? Number(searchParams.get("departmentId"))
        : null;

    const [members, setMembers] = useState<MemberRecord[]>(
        initialMemberRecords
    );

    const [search, setSearch] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMember, setSelectedMember] =
        useState<MemberRecord | null>(null);

    const isDepartmentManager = user.role === "Department Manager";

    const canManageMembers =
        user.role === "Club Leader" || user.role === "HR";

    const visibleMembers = useMemo(() => {
        let result = members;

        if (isDepartmentManager) {
            if (user.departmentId === null) return [];

            result = result.filter(
                (member) => member.departmentId === user.departmentId
            );
        }

        if (requestedDepartmentId !== null) {
            result = result.filter(
                (member) => member.departmentId === requestedDepartmentId
            );
        }

        return result;
    }, [
        members,
        isDepartmentManager,
        user.departmentId,
        requestedDepartmentId,
    ]);

    const filteredMembers = useMemo(() => {
        return visibleMembers.filter((member) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                member.fullName.toLowerCase().includes(searchValue) ||
                member.email.toLowerCase().includes(searchValue) ||
                (member.phone ?? "").toLowerCase().includes(searchValue);

            const matchesDepartment =
                departmentFilter === "all" ||
                String(member.departmentId) === departmentFilter;

            const matchesStatus =
                statusFilter === "all" ||
                member.status === statusFilter;

            return matchesSearch && matchesDepartment && matchesStatus;
        });
    }, [visibleMembers, search, departmentFilter, statusFilter]);

    const totalMembers = visibleMembers.length;

    const activeMembers = visibleMembers.filter(
        (member) => member.status === "active"
    ).length;

    const inactiveMembers = visibleMembers.filter(
        (member) => member.status === "inactive"
    ).length;

    function getDepartmentName(departmentId: number | null) {
        if (departmentId === null) return "Not assigned";

        return (
            initialDepartments.find(
                (department) => department.id === departmentId
            )?.name ?? "Unknown"
        );
    }

    function openAddModal() {
        if (!canManageMembers) return;

        setSelectedMember(null);
        setIsModalOpen(true);
    }

    function openEditModal(member: MemberRecord) {
        if (!canManageMembers) return;

        setSelectedMember(member);
        setIsModalOpen(true);
    }

    function handleSaveMember(data: MemberFormData) {
        if (!canManageMembers) return;

        if (selectedMember) {
            setMembers((current) =>
                current.map((member) =>
                    member.id === selectedMember.id
                        ? { ...member, ...data }
                        : member
                )
            );
        } else {
            const newMember: MemberRecord = {
                id: Date.now(),
                ...data,
                status: "active",
                joinedAt: new Date().toISOString().slice(0, 10),
            };

            setMembers((current) => [newMember, ...current]);
        }

        setIsModalOpen(false);
        setSelectedMember(null);
    }

    function handleToggleStatus(id: number) {
        if (!canManageMembers) return;

        setMembers((current) =>
            current.map((member) =>
                member.id === id
                    ? {
                        ...member,
                        status:
                            member.status === "active"
                                ? "inactive"
                                : "active",
                    }
                    : member
            )
        );
    }

    function handleDeleteMember(id: number) {
        if (!canManageMembers) return;

        const targetMember = members.find((member) => member.id === id);
        if (!targetMember) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete ${targetMember.fullName}?`
        );

        if (!confirmed) return;

        setMembers((current) =>
            current.filter((member) => member.id !== id)
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Members Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        {isDepartmentManager
                            ? "View members belonging to your department."
                            : "Manage all registered club members."}
                    </p>
                </div>

                {canManageMembers && (
                    <button
                        onClick={openAddModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        <Plus size={18} />
                        Add Member
                    </button>
                )}
            </div>

            {isDepartmentManager && (
                <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                    <Building2
                        size={21}
                        className="mt-0.5 shrink-0 text-indigo-600"
                    />
                    <div>
                        <p className="font-semibold text-indigo-900">
                            Read-only access
                        </p>
                        <p className="mt-1 text-sm text-indigo-700">
                            You can view members of your department. Member
                            management actions are not available for your role.
                        </p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">
                                Total Members
                            </p>
                            <p className="mt-2 text-2xl font-bold text-slate-800">
                                {totalMembers}
                            </p>
                        </div>
                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                            <Users size={22} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">
                                Active Members
                            </p>
                            <p className="mt-2 text-2xl font-bold text-emerald-600">
                                {activeMembers}
                            </p>
                        </div>
                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                            <UserCheck size={22} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">
                                Inactive Members
                            </p>
                            <p className="mt-2 text-2xl font-bold text-amber-600">
                                {inactiveMembers}
                            </p>
                        </div>
                        <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                            <UserX size={22} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search by name, email or phone..."
                            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    {!isDepartmentManager && (
                        <select
                            value={departmentFilter}
                            onChange={(event) =>
                                setDepartmentFilter(event.target.value)
                            }
                            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                        >
                            <option value="all">All Departments</option>
                            {initialDepartments.map((department) => (
                                <option
                                    key={department.id}
                                    value={department.id}
                                >
                                    {department.name}
                                </option>
                            ))}
                        </select>
                    )}

                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Member
                            </th>
                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Contact
                            </th>
                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Department
                            </th>
                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Role
                            </th>
                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Joined Date
                            </th>
                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Status
                            </th>

                            {canManageMembers && (
                                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Actions
                                </th>
                            )}
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                        {filteredMembers.map((member) => (
                            <tr
                                key={member.id}
                                className="transition hover:bg-slate-50/70"
                            >
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
                                            {member.fullName
                                                .split(" ")
                                                .map((part) => part[0])
                                                .slice(0, 2)
                                                .join("")
                                                .toUpperCase()}
                                        </div>
                                        <span className="font-semibold text-slate-800">
                                                {member.fullName}
                                            </span>
                                    </div>
                                </td>

                                <td className="px-6 py-4">
                                    <div className="text-sm text-slate-700">
                                        {member.email}
                                    </div>
                                    <div className="mt-1 text-xs text-slate-400">
                                        {member.phone || "No phone"}
                                    </div>
                                </td>

                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                        <Building2
                                            size={15}
                                            className="text-slate-400"
                                        />
                                        {getDepartmentName(member.departmentId)}
                                    </div>
                                </td>

                                <td className="px-6 py-4">
                                        <span className="inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                                            {member.role}
                                        </span>
                                </td>

                                <td className="px-6 py-4 text-sm text-slate-500">
                                    {member.joinedAt}
                                </td>

                                <td className="px-6 py-4">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                member.status === "active"
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-amber-50 text-amber-700"
                                            }`}
                                        >
                                            {member.status === "active"
                                                ? "Active"
                                                : "Inactive"}
                                        </span>
                                </td>

                                {canManageMembers && (
                                    <td className="px-6 py-4">
                                        <div className="flex justify-end gap-1">
                                            <button
                                                onClick={() =>
                                                    openEditModal(member)
                                                }
                                                title="Edit member"
                                                className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                                            >
                                                <Edit size={17} />
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleToggleStatus(member.id)
                                                }
                                                title={
                                                    member.status === "active"
                                                        ? "Deactivate member"
                                                        : "Activate member"
                                                }
                                                className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                                            >
                                                <Power size={17} />
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleDeleteMember(member.id)
                                                }
                                                title="Delete member"
                                                className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}

                        {filteredMembers.length === 0 && (
                            <tr>
                                <td
                                    colSpan={canManageMembers ? 7 : 6}
                                    className="px-6 py-12 text-center"
                                >
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                        <UserPlus size={22} />
                                    </div>
                                    <p className="mt-3 font-medium text-slate-700">
                                        No members found
                                    </p>
                                    <p className="mt-1 text-sm text-slate-400">
                                        Try changing your search or filters.
                                    </p>
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
                    Showing {filteredMembers.length} of {totalMembers} members
                </div>
            </div>

            {canManageMembers && isModalOpen && (
                <MemberDialog
                    member={selectedMember}
                    onClose={() => {
                        setIsModalOpen(false);
                        setSelectedMember(null);
                    }}
                    onSave={handleSaveMember}
                />
            )}
        </div>
    );
}
