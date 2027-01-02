import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, Building2, Search, X } from "lucide-react";
import FilterDropdown from "../../shared/FilterDropdown";

import type { Department, Member } from "../../../types/api";
import { errorMessage } from "../../../api/client";

type Props = {
  department: Department | null;
  departments: Department[];
  members: Member[];
  onSave: (
    name: string,
    description: string,
    managerMemberId: number | null,
    password: string,
  ) => Promise<void>;
  onClose: () => void;
};

const MEMBERS_PER_PAGE = 5;

export default function DepartmentForm({
  department,
  departments,
  members,
  onSave,
  onClose,
}: Props) {
  const [name, setName] = useState(department?.name ?? "");
  const [description, setDescription] = useState(department?.description ?? "");
  const [managerId, setManagerId] = useState("");
  const [step, setStep] = useState<"details" | "manager">("details");
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const eligibleManagers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return members.filter((member) => {
      const departmentName =
        departments.find((item) => item.id === member.department_id)?.name ??
        "";
      const matchesSearch =
        `${member.full_name} ${member.email} ${departmentName}`
          .toLowerCase()
          .includes(term);
      const matchesDepartment =
        departmentFilter === "all" ||
        String(member.department_id) === departmentFilter;
      return matchesSearch && matchesDepartment;
    });
  }, [members, departments, search, departmentFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(eligibleManagers.length / MEMBERS_PER_PAGE),
  );
  const pageMembers = eligibleManagers.slice(
    (currentPage - 1) * MEMBERS_PER_PAGE,
    currentPage * MEMBERS_PER_PAGE,
  );

  function handleDetailsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Department name is required.");
      return;
    }

    const duplicate = departments.some(
      (item) =>
        item.name.toLowerCase() === cleanName.toLowerCase() &&
        item.id !== department?.id,
    );
    if (duplicate) {
      setError("A department with this name already exists.");
      return;
    }

    setError("");
    setStep("manager");
  }

  const selectedMember = members.find(
    (member) => String(member.id) === managerId,
  );
  const needsPassword = selectedMember?.has_account === 0;

  async function handleSave() {
    if (!managerId && !department) {
      setError("Select one active member to manage this department.");
      return;
    }

    if (needsPassword && password.length < 8) {
      setError("Enter an initial password of at least 8 characters.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave(
        name.trim(),
        description.trim(),
        managerId ? Number(managerId) : null,
        needsPassword ? password : "",
      );
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5">
      <section className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Building2 size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {step === "manager"
                  ? "Choose Department Manager"
                  : department
                    ? "Edit Department"
                    : "Create Department"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {step === "details"
                  ? "Step 1 of 2 · Enter the department information."
                  : "Step 2 of 2 · Choose an active member from another department."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {step === "manager" ? (
          <div className="p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search members by name or department..."
                  aria-label="Search members by name or department"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                />
              </div>
              <FilterDropdown
                value={departmentFilter}
                onChange={(event) => {
                  setDepartmentFilter(event);
                  setCurrentPage(1);
                }}
                label="Department"
                className="sm:w-56"
                options={[
                  { label: "All departments", value: "all" },
                  ...departments.map((item) => ({
                    label: item.name,
                    value: String(item.id),
                  })),
                ]}
              />
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="w-12 px-4 py-3">
                        <span className="sr-only">Select</span>
                      </th>
                      <th className="px-4 py-3">Member</th>
                      <th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pageMembers.map((member) => {
                      const selected = managerId === String(member.id);
                      const memberDepartment = departments.find(
                        (item) => item.id === member.department_id,
                      );
                      return (
                        <tr
                          key={member.id}
                          onClick={() => {
                            setManagerId(String(member.id));
                            setError("");
                          }}
                          className={`cursor-pointer transition ${selected ? "bg-indigo-50/70" : "hover:bg-slate-50"}`}
                        >
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={(event) =>
                                setManagerId(
                                  event.target.checked ? String(member.id) : "",
                                )
                              }
                              onClick={(event) => event.stopPropagation()}
                              aria-label={`Select ${member.full_name} as department manager`}
                              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-800">
                              {member.full_name}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500">
                              {member.email}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {memberDepartment?.name ?? "—"}
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                              Active
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {pageMembers.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-12 text-center text-sm text-slate-500"
                        >
                          No active members found for this search and
                          department.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">
                  Showing{" "}
                  {eligibleManagers.length === 0
                    ? 0
                    : (currentPage - 1) * MEMBERS_PER_PAGE + 1}
                  –
                  {Math.min(
                    currentPage * MEMBERS_PER_PAGE,
                    eligibleManagers.length,
                  )}{" "}
                  of {eligibleManagers.length} members
                </p>
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={currentPage === 1}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="px-2 text-sm font-semibold text-slate-700">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) => Math.min(totalPages, page + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>

            {needsPassword && (
              <label className="mt-4 block text-sm font-semibold text-slate-700">
                Initial password for this manager *
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                />
                <span className="mt-1 block text-xs font-normal text-slate-500">
                  This member has no account yet. They will sign in with their
                  email and this password.
                </span>
              </label>
            )}

            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

            <div className="mt-5 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setStep("details");
                  setError("");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <ArrowLeft size={16} />
                Back
              </button>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || (!managerId && !department)}
                  className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {department ? "Save Changes" : "Create Department"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleDetailsSubmit} className="space-y-5 p-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Department Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                placeholder="e.g. Development"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Description
              </label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the department..."
                rows={4}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Next
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
