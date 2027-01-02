import { useMemo, useState } from "react";

import ApplicationStats from "../../components/admin/applications/ApplicationStats";
import ApplicationFilters, {
  type ApplicationFilter,
} from "../../components/admin/applications/ApplicationFilters";
import ApplicationsTable from "../../components/admin/applications/ApplicationsTable";
import ApplicationDetailsModal from "../../components/admin/applications/ApplicationDetailsModal";
import ActionDialog from "../../components/admin/shared/ActionDialog";
import AdminPage from "../../components/admin/shared/AdminPage";
import pair from "../../assets/images/site/pair-programming.webp";

import { api, errorMessage, useApi } from "../../api/client";
import type {
  Department,
  MembershipApplication,
  Undoable,
} from "../../types/api";
import LoadState from "../../components/shared/LoadState";
import { useToast } from "../../context/toast";

export default function Applications() {
  const applicationsRequest = useApi<MembershipApplication[]>(
    "/admin/applications",
  );
  const departmentsRequest = useApi<Department[]>("/admin/departments");
  const applications = useMemo(
    () => applicationsRequest.data ?? [],
    [applicationsRequest.data],
  );
  const departments = departmentsRequest.data ?? [];

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ApplicationFilter>("all");

  const [selectedApplication, setSelectedApplication] =
    useState<MembershipApplication | null>(null);
  const [feedback, setFeedback] = useState<{
    title: string;
    message: string;
    confirmLabel?: string;
    onConfirm?: () => void;
  } | null>(null);

  const showToast = useToast();

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const matchesSearch = `${application.full_name} ${application.email}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter = filter === "all" || application.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [applications, search, filter]);

  async function updateApplication(
    id: number,
    status: "accepted" | "rejected",
    departmentId?: number,
  ) {
    try {
      const { undo } = await api<Undoable>(`/admin/applications/${id}/status`, {
        method: "PATCH",
        body: { status, department_id: departmentId },
      });
      showToast("success", `Application ${status}.`, undo);
      setSelectedApplication(null);
    } catch (err) {
      showToast("error", errorMessage(err));
    }
  }

  function handleAccept(departmentId: number) {
    if (!selectedApplication) return;

    updateApplication(selectedApplication.id, "accepted", departmentId);
  }

  function handleReject() {
    if (!selectedApplication) return;

    const application = selectedApplication;

    setFeedback({
      title: "Reject application?",
      message: `Are you sure you want to reject the application from ${application.full_name}?`,
      confirmLabel: "Reject application",
      onConfirm: () => updateApplication(application.id, "rejected"),
    });
  }

  if (!applicationsRequest.data || !departmentsRequest.data) {
    return (
      <LoadState
        error={applicationsRequest.error || departmentsRequest.error}
        onRetry={() => {
          applicationsRequest.reload();
          departmentsRequest.reload();
        }}
      />
    );
  }

  return (
    <AdminPage
      title="Membership applications"
      image={pair}
      intro="Read what applicants wrote and decide who joins."
      stats={<ApplicationStats applications={applications} />}
    >
      <ApplicationFilters
        search={search}
        filter={filter}
        onSearchChange={setSearch}
        onFilterChange={setFilter}
      />

      <ApplicationsTable
        applications={filteredApplications}
        onView={setSelectedApplication}
      />

      {selectedApplication && (
        <ApplicationDetailsModal
          application={selectedApplication}
          departments={departments}
          onClose={() => setSelectedApplication(null)}
          onAccept={handleAccept}
          onReject={handleReject}
        />
      )}

      {feedback && (
        <ActionDialog
          {...feedback}
          variant={feedback.onConfirm ? "danger" : "info"}
          onClose={() => setFeedback(null)}
        />
      )}
    </AdminPage>
  );
}
