import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Building2, Plus } from "lucide-react";

import type { AdminUser } from "../../context/auth";
import DepartmentCard from "../../components/admin/departments/DepartmentCard";
import DepartmentForm from "../../components/admin/departments/DepartmentForm";

import LoadState from "../../components/shared/LoadState";
import { useToast } from "../../context/toast";
import { api, errorMessage, useApi } from "../../api/client";
import engineering from "../../assets/images/site/engineering.webp";
import AccessNote from "../../components/admin/shared/AccessNote";
import ActionDialog from "../../components/admin/shared/ActionDialog";
import AdminPage from "../../components/admin/shared/AdminPage";
import EmptyState from "../../components/admin/shared/EmptyState";
import SearchInput from "../../components/admin/shared/SearchInput";
import StatStrip from "../../components/admin/shared/StatStrip";
import { buttonAccent, card } from "../../components/admin/shared/styles";
import type { Department, Member, Undoable } from "../../types/api";

export default function Departments() {
  const user = useOutletContext<AdminUser>();

  const isDepartmentManager = user.role === "Department Manager";

  const canManageDepartments =
    user.role === "Club Leader" || user.role === "HR";

  const departmentsRequest = useApi<Department[]>("/admin/departments");
  // Only used to pick a manager, which Department Managers can't do.
  const membersRequest = useApi<Member[]>(
    canManageDepartments ? "/admin/members" : null,
  );
  const departments = useMemo(
    () => departmentsRequest.data ?? [],
    [departmentsRequest.data],
  );
  const members = membersRequest.data ?? [];

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  const [editingDepartment, setEditingDepartment] = useState<Department | null>(
    null,
  );

  const [departmentToDelete, setDepartmentToDelete] =
    useState<Department | null>(null);

  const showToast = useToast();

  const assignedDepartmentName =
    departments.find((department) => department.id === user.departmentId)
      ?.name ?? "Not assigned";

  const visibleDepartments = useMemo(() => {
    let result = isDepartmentManager
      ? departments.filter((department) => department.id === user.departmentId)
      : departments;

    const term = search.trim().toLowerCase();

    if (term) {
      result = result.filter(
        (department) =>
          department.name.toLowerCase().includes(term) ||
          (department.description ?? "").toLowerCase().includes(term),
      );
    }

    return result;
  }, [departments, search, isDepartmentManager, user.departmentId]);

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

  async function handleSave(
    name: string,
    description: string,
    managerMemberId: number | null,
    password: string,
  ) {
    if (!canManageDepartments) return;

    await api(
      editingDepartment
        ? `/admin/departments/${editingDepartment.id}`
        : "/admin/departments",
      {
        method: editingDepartment ? "PUT" : "POST",
        body: {
          name,
          description,
          manager_member_id: managerMemberId,
          manager_password: password,
        },
      },
    );

    showToast(
      "success",
      editingDepartment
        ? "Department updated successfully."
        : "Department created successfully.",
    );
    setFormOpen(false);
    setEditingDepartment(null);
  }

  async function deleteDepartment(department: Department) {
    try {
      const { undo } = await api<Undoable>(
        `/admin/departments/${department.id}`,
        { method: "DELETE" },
      );
      showToast("success", `${department.name} was deleted.`, undo);
    } catch (err) {
      showToast("error", errorMessage(err));
    }
  }

  if (!departmentsRequest.data) {
    return (
      <LoadState
        error={departmentsRequest.error}
        onRetry={departmentsRequest.reload}
      />
    );
  }

  return (
    <AdminPage
      title="Departments"
      image={engineering}
      intro={
        isDepartmentManager
          ? "The department you are responsible for."
          : "The fields of science and technology the club covers."
      }
      action={
        canManageDepartments && (
          <button
            type="button"
            onClick={openCreateForm}
            className={buttonAccent}
          >
            <Plus size={18} />
            Add department
          </button>
        )
      }
      stats={
        <StatStrip
          stats={[
            isDepartmentManager
              ? { label: "your department", value: assignedDepartmentName }
              : { label: "departments", value: departments.length },
            { label: "your role", value: user.role },
          ]}
        />
      }
    >
      <AccessNote
        title={
          isDepartmentManager ? "Read-only access" : "Administrative access"
        }
      >
        {isDepartmentManager
          ? "You can view your department. Only the Club Leader and HR can create or edit departments."
          : "You can view, create, update and delete departments."}
      </AccessNote>

      {!isDepartmentManager && (
        <div className="flex sm:max-w-md">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name or description"
            label="Search departments"
          />
        </div>
      )}

      {visibleDepartments.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={Building2}
            title="No departments found"
            text={
              isDepartmentManager && user.departmentId === null
                ? "Your account is not assigned to a department."
                : "Try another search."
            }
          />
        </div>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleDepartments.map((department) => (
            <DepartmentCard
              key={department.id}
              department={department}
              canEdit={canManageDepartments}
              onEdit={openEditForm}
              onDelete={setDepartmentToDelete}
            />
          ))}
        </ul>
      )}

      {departmentToDelete && (
        <ActionDialog
          title="Delete department?"
          message={`Only a department without members, a manager, events or applications can be deleted. You can undo deleting ${departmentToDelete.name} for a few seconds.`}
          confirmLabel="Delete department"
          variant="danger"
          onClose={() => setDepartmentToDelete(null)}
          onConfirm={() => deleteDepartment(departmentToDelete)}
        />
      )}

      {/* Create / Edit form */}
      {canManageDepartments && formOpen && (
        <DepartmentForm
          key={editingDepartment?.id ?? "new"}
          department={editingDepartment}
          departments={departments}
          onSave={handleSave}
          members={members.filter(
            (member) =>
              member.status === "active" &&
              member.department_id !== null &&
              member.department_id !== editingDepartment?.id &&
              !member.is_manager &&
              member.account_role !== "HR" &&
              member.account_role !== "Club Leader",
          )}
          onClose={() => {
            setFormOpen(false);
            setEditingDepartment(null);
          }}
        />
      )}
    </AdminPage>
  );
}
