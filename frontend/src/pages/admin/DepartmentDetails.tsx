import {
  useNavigate,
  useOutletContext,
  useParams,
  Navigate,
} from "react-router-dom";

import { useState } from "react";
import { Building2 } from "lucide-react";

import type { AdminUser } from "../../context/auth";

import { api, useApi } from "../../api/client";
import type { ClubEvent, Department, Member } from "../../types/api";
import LoadState from "../../components/shared/LoadState";
import Toast from "../../components/shared/Toast";

// Department details components
import DepartmentHeader from "../../components/admin/department-details/DepartmentHeader";
import DepartmentOverview from "../../components/admin/department-details/DepartmentOverview";
import DepartmentEvents from "../../components/admin/department-details/DepartmentEvents";
import DepartmentMembers from "../../components/admin/department-details/DepartmentMembers";
import ChangeManagerModal from "../../components/admin/department-details/ChangeManagerModal";

export default function DepartmentDetails() {
  const { id } = useParams();
  const departmentId = Number(id);

  return (
    <DepartmentDetailsContent key={departmentId} departmentId={departmentId} />
  );
}

type DepartmentDetailsContentProps = {
  departmentId: number;
};

function DepartmentDetailsContent({
  departmentId,
}: DepartmentDetailsContentProps) {
  const navigate = useNavigate();

  const user = useOutletContext<AdminUser>();

  const departmentsRequest = useApi<Department[]>("/admin/departments");
  const membersRequest = useApi<Member[]>("/admin/members");
  // HR has no access to events.
  const eventsRequest = useApi<ClubEvent[]>(
    user.role === "HR" ? null : "/admin/events",
  );
  const departments = departmentsRequest.data ?? [];
  const allMembers = membersRequest.data ?? [];
  const events = eventsRequest.data ?? [];

  // States
  const [changingManager, setChangingManager] = useState(false);
  const [newManagerId, setNewManagerId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberStatusFilter, setMemberStatusFilter] = useState("all");
  const [success, setSuccess] = useState("");

  const MEMBERS_PER_PAGE = 7;

  // Find department
  const department = departments.find((item) => item.id === departmentId);

  // Permissions
  const canChangeManager = user.role === "Club Leader" || user.role === "HR";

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

  const requests = [departmentsRequest, membersRequest, eventsRequest];

  if (requests.some((request) => request.loading || request.error)) {
    // A failed refresh keeps the data already on screen.
    if (!departmentsRequest.data || !membersRequest.data) {
      return (
        <LoadState
          error={requests.find((request) => request.error)?.error ?? ""}
          onRetry={() => requests.forEach((request) => request.reload())}
        />
      );
    }
  }

  // Department not found
  if (!department) {
    return (
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <Building2 className="mx-auto text-slate-300" size={42} />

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
    (member) => member.department_id === department.id,
  );

  const term = memberSearch.trim().toLowerCase();

  const filteredDepartmentMembers = departmentMembers.filter((member) => {
    const matchesSearch = `${member.full_name} ${member.email}`
      .toLowerCase()
      .includes(term);

    const matchesStatus =
      memberStatusFilter === "all" || member.status === memberStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // All department events sorted by date
  const departmentEvents = events
    .filter((event) => event.department_id === department.id)
    .sort(
      (a, b) =>
        new Date(a.event_date).getTime() - new Date(b.event_date).getTime(),
    );

  // Only the 3 nearest upcoming events
  const upcomingDepartmentEvents = departmentEvents
    .filter((event) => event.status === "upcoming")
    .slice(0, 3);

  // Statistics
  const activeMembers = departmentMembers.filter(
    (member) => member.status === "active",
  ).length;

  const upcomingEvents = departmentEvents.filter(
    (event) => event.status === "upcoming",
  ).length;

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredDepartmentMembers.length / MEMBERS_PER_PAGE),
  );

  const startIndex = (currentPage - 1) * MEMBERS_PER_PAGE;

  const currentMembers = filteredDepartmentMembers.slice(
    startIndex,
    startIndex + MEMBERS_PER_PAGE,
  );

  // Close manager popup
  function closeManagerPopup() {
    setChangingManager(false);
    setNewManagerId("");
  }

  // Change department manager
  async function saveManagerChange(password: string) {
    if (!canChangeManager || !newManagerId) return;

    await api(`/admin/departments/${departmentId}/manager`, {
      method: "PUT",
      body: { member_id: Number(newManagerId), password },
    });

    setSuccess("Department manager changed successfully.");
    closeManagerPopup();
  }

  // Pagination page numbers
  const visiblePages = Array.from(
    { length: totalPages },
    (_, index) => index + 1,
  ).filter(
    (page) =>
      page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1,
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Department Header and Overview */}
      <DepartmentHeader
        department={department}
        onBack={() => navigate("/admin/departments")}
      >
        <DepartmentOverview
          managerName={department.manager_name}
          departmentMembers={departmentMembers}
          departmentEventsCount={
            user.role === "HR" ? null : departmentEvents.length
          }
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
            navigate(`/admin/departments/${department.id}/events`)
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
      {changingManager && canChangeManager && (
        <ChangeManagerModal
          department={department}
          allMembers={allMembers}
          newManagerId={newManagerId}
          onManagerChange={setNewManagerId}
          onClose={closeManagerPopup}
          onSave={saveManagerChange}
        />
      )}

      <Toast message={success} onClose={() => setSuccess("")} />
    </div>
  );
}
