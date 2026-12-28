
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

export default function Departments() {
    const user = useOutletContext<AdminUser>();
    const navigate = useNavigate();

    const [departments, setDepartments] = useState<Department[]>(
        initialDepartments
    );

    const [search, setSearch] = useState("");
    const [formOpen, setFormOpen] = useState(false);

    const [editingDepartment, setEditingDepartment] =
        useState<Department | null>(null);

    const [notification, setNotification] = useState("");

    const isDepartmentManager =
        user.role === "Department Manager";

    const canManageDepartments =
        user.role === "Club Leader" || user.role === "HR";

    // Department Manager only sees their assigned department.
    const visibleDepartments = useMemo(() => {
        let result = departments;

        if (isDepartmentManager) {
            if (user.departmentId === null) {
                return [];
            }

            result = result.filter(
                (department) => department.id === user.departmentId
            );
        }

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
        isDepartmentManager,
        search,
        user.departmentId,
    ]);

    // Open the existing department details page.
    function handleView(department: Department) {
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

    function handleSave(name: string, description: string) {
        if (!canManageDepartments) return;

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
                managerId: null,
            };

            setDepartments((previous) => [
                ...previous,
                newDepartment,
            ]);

            setNotification("Department created successfully.");
        }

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
                            ? "View your assigned department."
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
                            ? "You can only view your assigned department. Creating and editing departments is not available for your role."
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

                            <h2 className="mt-3 text-3xl font-bold text-slate-900">
                                {visibleDepartments.length}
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
                            {isDepartmentManager
                                ? "My Department"
                                : "All Departments"}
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
                    department={editingDepartment}
                    onSave={handleSave}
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
