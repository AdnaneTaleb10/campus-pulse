
import { useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
    Building2,
    Plus,
    Search,
    X,
    Users,
    ShieldCheck,
} from "lucide-react";

import type { AdminUser } from "../../layouts/admin/AdminLayout";
import DepartmentCard from "../../components/admin/departments/DepartmentCard";
import DepartmentForm from "../../components/admin/departments/DepartmentForm";

import {
    initialDepartments,
    type Department,
} from "../../data/departmentsData";
import { initialMembers } from "../../data/ membersData";
import { appendActivity, useLocalData } from "../../data/localStore";
import { initialUsers, managerUserForDepartment, memberIsManager, ROLE_ID, type UserRecord } from "../../data/usersData";

export default function Departments() {
    const user = useOutletContext<AdminUser>();
    const navigate = useNavigate();

    const [departments, setDepartments] = useLocalData<Department[]>("departments", initialDepartments);
    const [members, setMembers] = useLocalData("members", initialMembers);
    const [users, setUsers] = useLocalData<UserRecord[]>("users", initialUsers);

    const [search, setSearch] = useState("");
    const [formOpen, setFormOpen] = useState(false);

    const [editingDepartment, setEditingDepartment] =
        useState<Department | null>(null);

    const [notification, setNotification] = useState("");

    const isDepartmentManager =
        user.role === "Department Manager";

    const canManageDepartments =
        user.role === "Club Leader" || user.role === "HR";

    const assignedDepartmentName = departments.find(
        (department) => department.id === user.departmentId
    )?.name ?? "Not assigned";

    const visibleDepartments = useMemo(() => {
        let result = departments;

        const term = search.trim().toLowerCase();

        if (term) {
            result = result.filter(
                (department) =>
                    department.name.toLowerCase().includes(term) ||
                    department.description.toLowerCase().includes(term)
            );
        }

        return result;
    }, [
        departments,
        search,
    ]);

    // Open the existing department details page.
    function handleView(department: Department) {
        if (isDepartmentManager && department.id !== user.departmentId) return;
        navigate(`/admin/departments/${department.id}`);
    }

    function openCreateForm() {
        if (!canManageDepartments) return;

        setEditingDepartment(null);
        setFormOpen(true);
    }

    function openEditForm(department: Department) {
        if (!canManageDepartments) return;

        setEditingDepartment(department);
        setFormOpen(true);
    }

    function handleSave(name: string, description: string, managerMemberId: number | null) {
        if (!canManageDepartments) return;

        if (!editingDepartment && managerMemberId === null) {
            setNotification("Please select a department manager.");
            return;
        }

        const duplicate = departments.some(
            (department) =>
                department.name.toLowerCase() === name.toLowerCase() &&
                department.id !== editingDepartment?.id
        );

        if (duplicate) {
            setNotification(
                "A department with this name already exists."
            );
            return;
        }

        const savedDepartmentId = editingDepartment?.id ?? Math.max(0, ...departments.map((item) => item.id)) + 1;
        const selectedManager = managerMemberId === null
            ? null
            : members.find((member) => member.id === managerMemberId) ?? null;
        if (managerMemberId !== null && (
            !selectedManager ||
            selectedManager.status !== "active" ||
            selectedManager.departmentId === null ||
            selectedManager.departmentId === savedDepartmentId ||
            memberIsManager(users, selectedManager.id)
        )) {
            setNotification("Choose an active member who is not already a department manager.");
            return;
        }

        const existingManager = managerUserForDepartment(users, savedDepartmentId);

        if (editingDepartment) {
            setDepartments((previous) =>
                previous.map((department) =>
                    department.id === editingDepartment.id
                        ? { ...department, name, description }
                        : department
                )
            );

            setNotification("Department updated successfully.");
        } else {
            const newDepartment: Department = {
                id:
                    Math.max(
                        0,
                        ...departments.map((department) => department.id)
                    ) + 1,
                name,
                description,
            };

            setDepartments((previous) => [
                ...previous,
                newDepartment,
            ]);

            setNotification("Department created successfully.");
        }

        if (managerMemberId !== null && selectedManager !== null) {
            setMembers((current) => current.map((member) => member.id === managerMemberId ? { ...member, departmentId: savedDepartmentId } : member));
        }
        if (managerMemberId !== null && existingManager?.memberId !== managerMemberId) {
            const managerMember = selectedManager!;
            const baseUsername = managerMember.email.split("@")[0].toLowerCase().replace(/[^a-z0-9.]/g, ".");
            const existingUsernames = new Set(users.map((item) => item.username));
            let username = baseUsername;
            let suffix = 2;
            while (existingUsernames.has(username)) username = `${baseUsername}${suffix++}`;
            const priorAccount = users.find((account) => account.memberId === managerMemberId);
            const nextUserId = Math.max(0, ...users.map((item) => item.id)) + 1;
            const updatedUsers = users.map((account) => {
                if (account.id === existingManager?.id) return { ...account, isActive: false };
                if (account.id === priorAccount?.id) return { ...account, roleId: ROLE_ID.departmentManager, departmentId: savedDepartmentId, isActive: true };
                return account;
            });
            setUsers(priorAccount ? updatedUsers : [...updatedUsers, {
                id: nextUserId, username, passwordHash: "demo-only", roleId: ROLE_ID.departmentManager,
                memberId: managerMemberId, departmentId: savedDepartmentId, isActive: true,
                createdAt: new Date().toISOString(),
            }]);
        }
        if (managerMemberId !== null) {
            const managerName = members.find((member) => member.id === managerMemberId)?.fullName ?? name;
            appendActivity({ actorName: user.username, actorRole: user.role, action: existingManager ? "Updated" : "Created", target: `Department ${name}`, description: `${existingManager ? "Assigned" : "Created with"} ${managerName} as department manager.`, departmentId: savedDepartmentId, departmentName: name });
        }
        appendActivity({ actorName: user.username, actorRole: user.role, action: editingDepartment ? "Updated" : "Created", target: `Department ${name}`, description: `${editingDepartment ? "Updated" : "Created"} department ${name}.`, departmentId: savedDepartmentId, departmentName: name });

        setFormOpen(false);
        setEditingDepartment(null);
    }

    return (
        <div className="mx-auto max-w-7xl space-y-8">

            {/* Page heading */}
            <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-semibold text-indigo-600">
                        CAMPUSPULSE / ORGANIZATION
                    </p>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                        Departments
                    </h1>

                    <p className="mt-2 text-slate-500">
                        {isDepartmentManager
                            ? "Browse all departments. You can open your assigned department."
                            : "Manage and explore your club departments."}
                    </p>
                </div>

                {canManageDepartments && (
                    <button
                        onClick={openCreateForm}
                        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        <Plus size={19} />
                        Add Department
                    </button>
                )}
            </section>

            {/* Role information */}
            <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                <ShieldCheck
                    size={21}
                    className="mt-0.5 shrink-0 text-indigo-600"
                />

                <div>
                    <p className="font-semibold text-indigo-900">
                        {isDepartmentManager
                            ? "Read-only access"
                            : "Administrative access"}
                    </p>

                    <p className="mt-1 text-sm text-indigo-700">
                        {isDepartmentManager
                            ? "You can browse all departments, but can only open your assigned department. Creating and editing departments is not available for your role."
                            : "You can view, create and update departments."}
                    </p>
                </div>
            </div>

            {/* Statistics */}
            <section className="grid gap-5 sm:grid-cols-2">

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                {isDepartmentManager
                                    ? "Your Department"
                                    : "Total Departments"}
                            </p>

                            <h2 className={`mt-3 font-bold text-slate-900 ${isDepartmentManager ? "break-words text-xl" : "text-3xl"}`}>
                                {isDepartmentManager ? assignedDepartmentName : visibleDepartments.length}
                            </h2>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <Building2 size={24} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Your Role
                            </p>

                            <h2 className="mt-3 text-xl font-bold text-slate-900">
                                {user.role}
                            </h2>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                            <Users size={24} />
                        </div>
                    </div>
                </div>

            </section>

            {/* Department list */}
            <section>

                <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            All Departments
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {visibleDepartments.length} department(s) found
                        </p>
                    </div>

                    <div className="relative w-full sm:max-w-xs">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search departments..."
                            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                        />
                    </div>
                </div>

                {visibleDepartments.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

                        <Building2
                            size={36}
                            className="mx-auto text-slate-300"
                        />

                        <h3 className="mt-4 font-semibold text-slate-800">
                            No departments found
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            {isDepartmentManager &&
                            user.departmentId === null
                                ? "Your account is not assigned to a department."
                                : "Try another search term."}
                        </p>

                    </div>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {visibleDepartments.map((department) => (
                            <DepartmentCard
                                key={department.id}
                                department={department}
                                canView={!isDepartmentManager || department.id === user.departmentId}
                                canEdit={canManageDepartments}
                                onView={handleView}
                                onEdit={openEditForm}
                            />
                        ))}
                    </div>
                )}

            </section>

            {/* Notification */}
            {notification && (
                <div className="fixed bottom-6 right-6 z-[60] flex max-w-sm items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                    <p className="flex-1 text-sm font-medium text-slate-700">
                        {notification}
                    </p>

                    <button
                        onClick={() => setNotification("")}
                        className="text-slate-400 hover:text-slate-700"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Create / Edit form */}
            {canManageDepartments && formOpen && (
                <DepartmentForm
                    key={editingDepartment?.id ?? "new"}
                    department={editingDepartment}
                    departments={departments}
                    onSave={handleSave}
                    members={members.filter((member) =>
                        member.status === "active" &&
                        member.departmentId !== null &&
                        member.departmentId !== editingDepartment?.id &&
                        !memberIsManager(users, member.id)
                    )}
                    onClose={() => {
                        setFormOpen(false);
                        setEditingDepartment(null);
                        setNotification("");
                    }}
                />
            )}

        </div>
    );
}
