
import {
    useNavigate,
    useOutletContext,
    useParams,
    Navigate,
} from "react-router-dom";

import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";

import type { AdminUser } from "../../layouts/admin/AdminLayout";

import {
    initialDepartments,
    type Department,
} from "../../data/departmentsData";

import {
    initialMembers,
    type Member,
} from "../../data/ membersData";

import {
    appendActivity,
    useLocalData,
} from "../../data/localStore";

import { useEvents } from "../../data/eventsData";

import {
    initialUsers,
    managerUserForDepartment,
    memberIsManager,
    ROLE_ID,
    type UserRecord,
} from "../../data/usersData";

// Department details components
import DepartmentHeader from "../../components/admin/department-details/DepartmentHeader";
import DepartmentOverview from "../../components/admin/department-details/DepartmentOverview";
import DepartmentEvents from "../../components/admin/department-details/DepartmentEvents";
import DepartmentMembers from "../../components/admin/department-details/DepartmentMembers";
import ChangeManagerModal from "../../components/admin/department-details/ChangeManagerModal";

export default function DepartmentDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const user = useOutletContext<AdminUser>();
    const events = useEvents();

    // Departments data
    const [departments] = useLocalData<Department[]>(
        "departments",
        initialDepartments
    );

    // Members data
    const [allMembers] = useLocalData<Member[]>(
        "members",
        initialMembers
    );

    // Users data
    const [users, setUsers] = useLocalData<UserRecord[]>(
        "users",
        initialUsers
    );

    // States
    const [changingManager, setChangingManager] = useState(false);
    const [newManagerId, setNewManagerId] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [memberSearch, setMemberSearch] = useState("");
    const [memberStatusFilter, setMemberStatusFilter] = useState("all");

    const MEMBERS_PER_PAGE = 7;
    const departmentId = Number(id);

    // Reset pagination when changing department
    useEffect(() => {
        setCurrentPage(1);
        setMemberSearch("");
        setMemberStatusFilter("all");
    }, [departmentId]);

    // Find department
    const department = departments.find(
        (item) => item.id === departmentId
    );

    const managerUser = department
        ? managerUserForDepartment(users, department.id)
        : undefined;

    const departmentManager = allMembers.find(
        (member) => member.id === managerUser?.memberId
    );

    // Permissions
    const canChangeManager =
        user.role === "Club Leader" || user.role === "HR";

    // Department Manager can only access their own department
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

    // Department not found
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

    // Department members
    const departmentMembers = allMembers.filter(
        (member) => member.departmentId === department.id
    );

    const term = memberSearch.trim().toLowerCase();
    const filteredDepartmentMembers = departmentMembers.filter((member) => {
        const matchesSearch = `${member.fullName} ${member.email}`.toLowerCase().includes(term);
        const matchesStatus = memberStatusFilter === "all" || member.status === memberStatusFilter;
        return matchesSearch && matchesStatus;
    });

    // All department events sorted by date
    const departmentEvents = events
        .filter((event) => event.departmentId === department.id)
        .sort(
            (a, b) =>
                new Date(a.eventDate).getTime() -
                new Date(b.eventDate).getTime()
        );

    // Only the 3 nearest upcoming events
    const upcomingDepartmentEvents = departmentEvents
        .filter((event) => event.status === "upcoming")
        .slice(0, 3);

    // Statistics
    const activeMembers = departmentMembers.filter(
        (member) => member.status === "active"
    ).length;

    const upcomingEvents = departmentEvents.filter(
        (event) => event.status === "upcoming"
    ).length;

    // Pagination
    const totalPages = Math.max(1, Math.ceil(filteredDepartmentMembers.length / MEMBERS_PER_PAGE));

    const startIndex = (currentPage - 1) * MEMBERS_PER_PAGE;

    const currentMembers = filteredDepartmentMembers.slice(
        startIndex,
        startIndex + MEMBERS_PER_PAGE
    );

    // Close manager popup
    function closeManagerPopup() {
        setChangingManager(false);
        setNewManagerId("");
    }

    // Change department manager
    function saveManagerChange() {
        if (!canChangeManager || !department || !newManagerId) return;

        const replacementId = Number(newManagerId);

        const replacement = allMembers.find(
            (member) =>
                member.id === replacementId &&
                member.status === "active" &&
                !memberIsManager(users, member.id) &&
                member.departmentId === department.id
        );

        if (!replacement) return;

        const usernameBase = replacement.email
            .split("@")[0]
            .toLowerCase()
            .replace(/[^a-z0-9.]/g, ".");

        const usernames = new Set(
            users.map((account) => account.username)
        );

        let username = usernameBase;
        let suffix = 2;

        while (usernames.has(username)) {
            username = `${usernameBase}${suffix++}`;
        }

        const priorAccount = users.find(
            (account) => account.memberId === replacement.id
        );

        const nextUserId =
            Math.max(0, ...users.map((account) => account.id)) + 1;

        const updatedUsers = users.map((account) => {
            if (account.id === managerUser?.id) {
                return {
                    ...account,
                    isActive: false,
                };
            }

            if (account.id === priorAccount?.id) {
                return {
                    ...account,
                    roleId: ROLE_ID.departmentManager,
                    departmentId: department.id,
                    isActive: true,
                };
            }

            return account;
        });

        setUsers(
            priorAccount
                ? updatedUsers
                : [
                    ...updatedUsers,
                    {
                        id: nextUserId,
                        username,
                        passwordHash: "demo-only",
                        roleId: ROLE_ID.departmentManager,
                        memberId: replacement.id,
                        departmentId: department.id,
                        isActive: true,
                        createdAt: new Date().toISOString(),
                    },
                ]
        );

        // Activity log
        appendActivity({
            actorName: user.username,
            actorRole: user.role,
            action: "Updated",
            target: `Department ${department.name}`,
            description: `Changed department manager to ${replacement.fullName}.`,
            departmentId: department.id,
            departmentName: department.name,
        });

        closeManagerPopup();
    }

    // Pagination page numbers
    const visiblePages = Array.from(
        { length: totalPages },
        (_, index) => index + 1
    ).filter(
        (page) =>
            page === 1 ||
            page === totalPages ||
            Math.abs(page - currentPage) <= 1
    );

    return (
        <div className="mx-auto max-w-7xl space-y-8">

            {/* Department Header and Overview */}
            <DepartmentHeader
                department={department}
                onBack={() => navigate("/admin/departments")}
            >
                <DepartmentOverview
                    departmentManager={departmentManager}
                    departmentMembers={departmentMembers}
                    departmentEventsCount={departmentEvents.length}
                    upcomingEventsCount={upcomingEvents}
                    activeMembersCount={activeMembers}
                    canChangeManager={canChangeManager}
                    onChangeManager={() => {
                        setChangingManager(true);
                        setNewManagerId("");
                    }}
                />
            </DepartmentHeader>

            {/* Department Events */}
            {user.role !== "HR" && (
                <DepartmentEvents
                    events={upcomingDepartmentEvents}
                    onViewAll={() =>
                        navigate(
                            `/admin/departments/${department.id}/events`
                        )
                    }
                />
            )}

            {/* Department Members */}
            <DepartmentMembers
                departmentMembers={departmentMembers}
                filteredMembers={filteredDepartmentMembers}
                currentMembers={currentMembers}
                currentPage={currentPage}
                totalPages={totalPages}
                startIndex={startIndex}
                membersPerPage={MEMBERS_PER_PAGE}
                visiblePages={visiblePages}
                onPageChange={setCurrentPage}
                search={memberSearch}
                onSearchChange={(value) => {
                    setMemberSearch(value);
                    setCurrentPage(1);
                }}
                statusFilter={memberStatusFilter}
                onStatusFilterChange={(value) => {
                    setMemberStatusFilter(value);
                    setCurrentPage(1);
                }}
            />

            {/* Change Manager Modal */}
            <ChangeManagerModal
                isOpen={changingManager && canChangeManager}
                department={department}
                allMembers={allMembers}
                users={users}
                newManagerId={newManagerId}
                onManagerChange={setNewManagerId}
                onClose={closeManagerPopup}
                onSave={saveManagerChange}
            />

        </div>
    );
}
