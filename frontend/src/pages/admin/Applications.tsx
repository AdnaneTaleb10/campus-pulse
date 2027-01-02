import { useMemo, useState } from "react";
import { ClipboardList, ShieldAlert } from "lucide-react";
import { useOutletContext } from "react-router-dom";

import type { AdminUser } from "../../context/auth";
import ApplicationStats from "../../components/admin/applications/ApplicationStats";
import ApplicationFilters, {
  type ApplicationFilter,
} from "../../components/admin/applications/ApplicationFilters";
import ApplicationsTable from "../../components/admin/applications/ApplicationsTable";
import ApplicationDetailsModal from "../../components/admin/applications/ApplicationDetailsModal";
import ActionDialog from "../../components/admin/shared/ActionDialog";

import { api, errorMessage, useApi } from "../../api/client";
import type { Department, MembershipApplication } from "../../types/api";
import LoadState from "../../components/shared/LoadState";
import Toast from "../../components/shared/Toast";

export default function Applications() {
  const user = useOutletContext<AdminUser>();

  // Only HR can review membership applications.
  const isHR = user.role === "HR";

  const applicationsRequest = useApi<MembershipApplication[]>(
    isHR ? "/admin/applications" : null,
  );
  const departmentsRequest = useApi<Department[]>(
    isHR ? "/admin/departments" : null,
  );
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

  const [success, setSuccess] = useState("");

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
      await api(`/admin/applications/${id}/status`, {
        method: "PATCH",
        body: { status, department_id: departmentId },
      });
      setSuccess(`Application ${status}.`);
      setSelectedApplication(null);
    } catch (err) {
      setFeedback({ title: "Action failed", message: errorMessage(err) });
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

  // Access restriction for all roles except HR.
  if (!isHR) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ShieldAlert size={28} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Access Restricted
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Only HR administrators are authorized to review, accept or reject
            membership applications.
          </p>
        </div>
      </div>
    );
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
    <div className="space-y-7">
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <ClipboardList size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Membership Applications
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Review applications and manage membership decisions.
            </p>
          </div>
        </div>
      </div>

      <ApplicationStats applications={applications} />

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

      <Toast message={success} onClose={() => setSuccess("")} />

      {feedback && (
        <ActionDialog
          {...feedback}
          variant={feedback.onConfirm ? "danger" : "info"}
          onClose={() => setFeedback(null)}
        />
      )}
    </div>
  );
}
