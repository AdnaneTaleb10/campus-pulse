import { useMemo, useState, type FormEvent } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { Pencil, Plus, Power, Trash2, Users } from "lucide-react";

import type { AdminUser } from "../../context/auth";

import { api, errorMessage, useApi } from "../../api/client";
import { formatDbDate } from "../../api/format";
import type {
  Department,
  Member,
  MemberInput,
  Undoable,
} from "../../types/api";
import ActionDialog from "../../components/admin/shared/ActionDialog";
import AccessNote from "../../components/admin/shared/AccessNote";
import AdminPage from "../../components/admin/shared/AdminPage";
import Avatar from "../../components/admin/shared/Avatar";
import EmptyState from "../../components/admin/shared/EmptyState";
import Modal from "../../components/admin/shared/Modal";
import Pagination from "../../components/admin/shared/Pagination";
import SearchInput from "../../components/admin/shared/SearchInput";
import StatusBadge from "../../components/admin/shared/StatusBadge";
import {
  buttonAccent,
  buttonPrimary,
  buttonSecondary,
  card,
  cell,
  fieldLabel,
  formError,
  headCell,
  iconButton,
  iconButtonDanger,
  input,
  tableHead,
  tableRow,
} from "../../components/admin/shared/styles";
import MemberStats from "../../components/admin/members/MemberStats";
import discussion from "../../assets/images/site/discussion.webp";
import EmailText from "../../components/shared/EmailText";
import FormSelect from "../../components/shared/FormSelect";
import FilterDropdown from "../../components/shared/FilterDropdown";
import LoadState from "../../components/shared/LoadState";
import { useToast } from "../../context/toast";

type Feedback = {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm?: () => void;
};

const MEMBERS_PER_PAGE = 7;
const NO_DEPARTMENT = "none";

type MemberDialogProps = {
  member: Member | null;
  departments: Department[];
  emailLocked: boolean;
  onClose: () => void;
  onSave: (data: MemberInput) => Promise<void>;
};

function MemberDialog({
  member,
  departments,
  emailLocked,
  onClose,
  onSave,
}: MemberDialogProps) {
  const [formData, setFormData] = useState<MemberInput>({
    full_name: member?.full_name ?? "",
    email: member?.email ?? "",
    phone: member?.phone ?? "",
    department_id: member?.department_id ?? null,
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const isHR = member?.account_role === "HR";
  const isLeader = member?.account_role === "Club Leader";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const full_name = formData.full_name.trim();
    const email = formData.email.trim();

    if (!full_name || !email) {
      setError("Full name and email are required.");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!member && formData.department_id === null) {
      setError("Please select a department.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave({
        ...formData,
        full_name,
        email,
        phone: formData.phone.trim(),
      });
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal
      title={member ? "Edit member" : "Add a member"}
      intro={member?.full_name}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p role="alert" className={formError}>
            {error}
          </p>
        )}

        <label className={fieldLabel}>
          Full name *
          <input
            type="text"
            value={formData.full_name}
            onChange={(event) =>
              setFormData({ ...formData, full_name: event.target.value })
            }
            placeholder="Enter full name"
            className={input}
            required
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className={fieldLabel}>
            Email address *
            <input
              type="email"
              value={formData.email}
              onChange={(event) =>
                setFormData({ ...formData, email: event.target.value })
              }
              placeholder="example@email.com"
              className={input}
              required
              readOnly={emailLocked}
            />
            {emailLocked && (
              <span className="mt-1.5 block font-normal text-slate-500">
                Only the Club Leader can change their own email.
              </span>
            )}
          </label>

          <label className={fieldLabel}>
            Phone number
            <input
              type="tel"
              value={formData.phone ?? ""}
              onChange={(event) =>
                setFormData({ ...formData, phone: event.target.value })
              }
              placeholder="Enter phone number"
              className={input}
            />
          </label>
        </div>

        <div>
          <label className={fieldLabel}>
            Department{member ? " (optional)" : " *"}
          </label>
          <FormSelect
            label="Department"
            value={
              formData.department_id
                ? String(formData.department_id)
                : isLeader
                  ? NO_DEPARTMENT
                  : ""
            }
            onChange={(value) =>
              setFormData({
                ...formData,
                department_id: value === NO_DEPARTMENT ? null : Number(value),
              })
            }
            disabled={isHR || Boolean(member?.is_manager)}
            required={!member}
            placeholder={isHR ? "No department" : "Select department"}
            options={[
              ...(isLeader
                ? [{ label: "No department", value: NO_DEPARTMENT }]
                : []),
              ...departments.map((department) => ({
                label: department.name,
                value: String(department.id),
              })),
            ]}
          />
          {isHR && (
            <p className="mt-1.5 text-sm text-slate-500">
              HR works for the whole club and can't belong to a department.
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
          <button type="button" onClick={onClose} className={buttonSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={buttonPrimary}>
            {member ? "Save changes" : "Add member"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Members() {
  const user = useOutletContext<AdminUser>();
  const [searchParams] = useSearchParams();

  const requestedDepartmentId = searchParams.has("departmentId")
    ? Number(searchParams.get("departmentId"))
    : null;

  const isDepartmentManager = user.role === "Department Manager";
  const canManageMembers = user.role === "Club Leader" || user.role === "HR";
  const canChangeMemberStatus = canManageMembers || isDepartmentManager;

  const membersRequest = useApi<Member[]>("/admin/members");
  const departmentsRequest = useApi<Department[]>("/admin/departments");
  const members = useMemo(
    () => membersRequest.data ?? [],
    [membersRequest.data],
  );
  const departments = departmentsRequest.data ?? [];

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const showToast = useToast();

  const visibleMembers = useMemo(() => {
    let result = members;

    if (isDepartmentManager) {
      if (user.departmentId === null) return [];

      result = result.filter(
        (member) => member.department_id === user.departmentId,
      );
    }

    if (requestedDepartmentId !== null) {
      result = result.filter(
        (member) => member.department_id === requestedDepartmentId,
      );
    }

    return result;
  }, [members, isDepartmentManager, user.departmentId, requestedDepartmentId]);

  const filteredMembers = useMemo(() => {
    const searchValue = search.toLowerCase();

    return visibleMembers.filter((member) => {
      const matchesSearch =
        member.full_name.toLowerCase().includes(searchValue) ||
        member.email.toLowerCase().includes(searchValue) ||
        (member.phone ?? "").toLowerCase().includes(searchValue);

      const matchesDepartment =
        departmentFilter === "all" ||
        String(member.department_id) === departmentFilter;

      const matchesStatus =
        statusFilter === "all" || member.status === statusFilter;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [visibleMembers, search, departmentFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMembers.length / MEMBERS_PER_PAGE),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * MEMBERS_PER_PAGE;

  const currentMembers = filteredMembers.slice(
    startIndex,
    startIndex + MEMBERS_PER_PAGE,
  );

  const totalMembers = visibleMembers.length;
  const activeMembers = visibleMembers.filter(
    (member) => member.status === "active",
  ).length;
  const inactiveMembers = totalMembers - activeMembers;

  function getDepartmentName(departmentId: number | null) {
    if (departmentId === null) return "Not assigned";

    return (
      departments.find((department) => department.id === departmentId)?.name ??
      "Unknown"
    );
  }

  function openAddModal() {
    if (!canManageMembers) return;

    setSelectedMember(null);
    setIsModalOpen(true);
  }

  function openEditModal(member: Member) {
    if (!canManageMembers) return;

    setSelectedMember(member);
    setIsModalOpen(true);
  }

  async function handleSaveMember(data: MemberInput) {
    if (!canManageMembers) return;

    await api(
      selectedMember ? `/admin/members/${selectedMember.id}` : "/admin/members",
      { method: selectedMember ? "PUT" : "POST", body: data },
    );

    showToast(
      "success",
      selectedMember
        ? "Member updated successfully."
        : "Member added successfully.",
    );
    setIsModalOpen(false);
    setSelectedMember(null);
  }

  async function deleteMember(member: Member) {
    try {
      const { undo } = await api<Undoable>(`/admin/members/${member.id}`, {
        method: "DELETE",
      });
      showToast("success", `${member.full_name} was deleted.`, undo);
    } catch (err) {
      showToast("error", errorMessage(err));
    }
  }

  function handleToggleStatus(member: Member) {
    if (!canChangeMemberStatus) return;

    const isActive = member.status === "active";

    const updateStatus = async () => {
      try {
        const { login_disabled, undo } = await api<
          Undoable & { login_disabled: boolean }
        >(`/admin/members/${member.id}/status`, {
          method: "PATCH",
          body: { status: isActive ? "inactive" : "active" },
        });

        showToast(
          "success",
          login_disabled
            ? "Member activated. Their staff login stays disabled; assign them as manager again to restore it."
            : `Member ${isActive ? "deactivated" : "activated"} successfully.`,
          undo,
        );
      } catch (err) {
        showToast("error", errorMessage(err));
      }
    };

    // Only deactivation requires confirmation.
    if (!isActive) {
      updateStatus();
      return;
    }

    setFeedback({
      title: "Deactivate member?",
      message: `Are you sure you want to deactivate ${member.full_name}? They will be marked as inactive.${
        member.account_role ? " Their staff login will be disabled too." : ""
      }`,
      confirmLabel: "Deactivate member",
      onConfirm: updateStatus,
    });
  }

  function handleDeleteMember(member: Member) {
    if (!canManageMembers) return;

    setFeedback({
      title: "Delete member?",
      message: `Are you sure you want to delete ${member.full_name}? You can undo this for a few seconds.`,
      confirmLabel: "Delete member",
      onConfirm: () => deleteMember(member),
    });
  }

  if (!membersRequest.data || !departmentsRequest.data) {
    return (
      <LoadState
        error={membersRequest.error || departmentsRequest.error}
        onRetry={() => {
          membersRequest.reload();
          departmentsRequest.reload();
        }}
      />
    );
  }

  return (
    <AdminPage
      title="Members"
      image={discussion}
      intro={
        isDepartmentManager
          ? "The members of your department."
          : "Everyone registered in the club."
      }
      action={
        canManageMembers && (
          <button type="button" onClick={openAddModal} className={buttonAccent}>
            <Plus size={18} />
            Add member
          </button>
        )
      }
      stats={
        <MemberStats
          total={totalMembers}
          active={activeMembers}
          inactive={inactiveMembers}
        />
      }
    >
      {isDepartmentManager && (
        <AccessNote title="Department access">
          You can activate or deactivate regular members of your department.
          Only the Club Leader and HR can add, edit or delete members.
        </AccessNote>
      )}

      <div className="flex flex-col gap-3 md:flex-row">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
          placeholder="Search by name, email or phone"
          label="Search members"
        />

        {!isDepartmentManager && (
          <FilterDropdown
            value={departmentFilter}
            onChange={(value) => {
              setDepartmentFilter(value);
              setCurrentPage(1);
            }}
            label="Department"
            className="md:w-56"
            options={[
              { label: "All departments", value: "all" },
              ...departments.map((department) => ({
                label: department.name,
                value: String(department.id),
              })),
            ]}
          />
        )}

        <FilterDropdown
          value={statusFilter}
          onChange={(value) => {
            setStatusFilter(value);
            setCurrentPage(1);
          }}
          label="Status"
          className="md:w-44"
          options={[
            { label: "All statuses", value: "all" },
            { label: "Active", value: "active" },
            { label: "Inactive", value: "inactive" },
          ]}
        />
      </div>

      <div className={`overflow-hidden ${card}`}>
        <div className="stack-table-wrap">
          <table className="stack-table w-full text-left text-sm">
            <thead className={tableHead}>
              <tr>
                <th className={headCell}>Member</th>
                <th className={headCell}>Contact</th>
                <th className={headCell}>Department</th>
                <th className={headCell}>Role</th>
                <th className={headCell}>Joined</th>
                <th className={headCell}>Status</th>
                {canChangeMemberStatus && (
                  <th className={headCell}>
                    <span className="sr-only">Actions</span>
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {currentMembers.map((member) => {
                const isDepartmentManagerMember = Boolean(member.is_manager);
                const isClubLeaderMember =
                  member.account_role === "Club Leader";
                // A replaced manager keeps an inactive account.
                const role =
                  member.account_role === "Department Manager" &&
                  !isDepartmentManagerMember
                    ? "Member"
                    : (member.account_role ?? "Member");

                return (
                  <tr key={member.id} className={tableRow}>
                    <td className={cell}>
                      <div className="flex items-center gap-3">
                        <Avatar name={member.full_name} />
                        <span className="font-semibold text-dark">
                          {member.full_name}
                        </span>
                      </div>
                    </td>

                    <td data-label="Contact" className={cell}>
                      <div className="min-w-40 text-slate-700 wrap-anywhere">
                        <EmailText email={member.email} />
                        <span className="mt-0.5 block text-slate-500">
                          {member.phone || "No phone"}
                        </span>
                      </div>
                    </td>

                    <td
                      data-label="Department"
                      className={`${cell} text-slate-600`}
                    >
                      {getDepartmentName(member.department_id)}
                    </td>

                    <td
                      data-label="Role"
                      className={`${cell} ${role === "Member" ? "text-slate-600" : "font-semibold text-primary"}`}
                    >
                      {role}
                    </td>

                    <td data-label="Joined" className={`${cell} text-slate-600`}>
                      {formatDbDate(member.joined_at)}
                    </td>

                    <td data-label="Status" className={cell}>
                      <StatusBadge status={member.status} />
                    </td>

                    {canChangeMemberStatus && (
                      <td className={cell}>
                        <div className="-mx-2.5 flex justify-end">
                          {canManageMembers && (
                            <button
                              type="button"
                              onClick={() => openEditModal(member)}
                              title="Edit member"
                              aria-label={`Edit ${member.full_name}`}
                              className={iconButton}
                            >
                              <Pencil size={17} />
                            </button>
                          )}

                          {!isClubLeaderMember &&
                            (canManageMembers || !member.account_role) && (
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(member)}
                                title={
                                  member.status === "active"
                                    ? "Deactivate member"
                                    : "Activate member"
                                }
                                aria-label={`${member.status === "active" ? "Deactivate" : "Activate"} ${member.full_name}`}
                                className={iconButton}
                              >
                                <Power size={17} />
                              </button>
                            )}

                          {canManageMembers && !member.account_role && (
                            <button
                              type="button"
                              onClick={() => handleDeleteMember(member)}
                              title="Delete member"
                              aria-label={`Delete ${member.full_name}`}
                              className={iconButtonDanger}
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}

              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={canChangeMemberStatus ? 7 : 6}>
                    <EmptyState
                      icon={Users}
                      title="No members found"
                      text="Try changing your search or filters."
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={safeCurrentPage}
          pageSize={MEMBERS_PER_PAGE}
          total={filteredMembers.length}
          noun="members"
          onChange={setCurrentPage}
        />
      </div>

      {canManageMembers && isModalOpen && (
        <MemberDialog
          member={selectedMember}
          departments={departments}
          emailLocked={
            selectedMember?.account_role === "Club Leader" &&
            user.role !== "Club Leader"
          }
          onClose={() => {
            setIsModalOpen(false);
            setSelectedMember(null);
          }}
          onSave={handleSaveMember}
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
