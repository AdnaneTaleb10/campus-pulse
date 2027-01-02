import {
  useOutletContext,
  useParams,
  Navigate,
} from "react-router-dom";

import { useState } from "react";

import type { AdminUser } from "../../context/auth";

import { api, useApi } from "../../api/client";
import type { ClubEvent, Department, Member } from "../../types/api";
import LoadState from "../../components/shared/LoadState";
import { useToast } from "../../context/toast";

// Department details components
import AdminPage from "../../components/admin/shared/AdminPage";
import { buttonAccent } from "../../components/admin/shared/styles";
import { departmentCover } from "../../components/client/covers";
import engineering from "../../assets/images/site/engineering.webp";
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
  const showToast = useToast();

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
      <AdminPage
        title="Department not found"
        image={engineering}
        intro="It may have been deleted."
        back={{ to: "/admin/departments", label: "All departments" }}
      >
        {null}
      </AdminPage>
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

  // The list can shrink while a later page is open.
  const page = Math.min(
    currentPage,
    Math.max(1, Math.ceil(filteredDepartmentMembers.length / MEMBERS_PER_PAGE)),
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

    showToast("success", "Department manager changed successfully.");
    closeManagerPopup();
  }

  return (
    <AdminPage
      title={department.name}
      image={departmentCover(department.name, department.description)}
      intro={
        department.description ||
        "No description has been provided for this department."
      }
      back={{ to: "/admin/departments", label: "All departments" }}
      action={
        canChangeManager && (
          <button
            type="button"
            onClick={() => {
              setChangingManager(true);
              setNewManagerId("");
            }}
            className={buttonAccent}
          >
            Change manager
          </button>
        )
      }
      stats={
        <DepartmentOverview
          managerName={department.manager_name}
          membersCount={departmentMembers.length}
          activeMembersCount={activeMembers}
          eventsCount={user.role === "HR" ? null : departmentEvents.length}
          upcomingEventsCount={upcomingEvents}
        />
      }
    >
      {user.role !== "HR" && (
        <DepartmentEvents
          events={upcomingDepartmentEvents}
          allEventsPath={`/admin/departments/${department.id}/events`}
        />
      )}

      <DepartmentMembers
        members={filteredDepartmentMembers}
        hasMembers={departmentMembers.length > 0}
        page={page}
        pageSize={MEMBERS_PER_PAGE}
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
    </AdminPage>
  );
}
