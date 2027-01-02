import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import type { Department, Member } from "../../../types/api";
import { errorMessage } from "../../../api/client";

type Props = {
  department: Department;
  allMembers: Member[];
  newManagerId: string;
  onManagerChange: (id: string) => void;
  onClose: () => void;
  onSave: (password: string) => Promise<void>;
};

const MEMBERS_PER_PAGE = 5;

export default function ChangeManagerModal({
  department,
  allMembers,
  newManagerId,
  onManagerChange,
  onClose,
  onSave,
}: Props) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const activeMembers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return allMembers.filter(
      (member) =>
        member.department_id === department.id &&
        member.status === "active" &&
        !member.is_manager &&
        `${member.full_name} ${member.email}`.toLowerCase().includes(term),
    );
  }, [allMembers, department.id, search]);

  const selectedMember = activeMembers.find(
    (member) => String(member.id) === newManagerId,
  );
  const needsPassword = selectedMember?.has_account === 0;

  async function handleSave() {
    if (needsPassword && password.length < 8) {
      setError("Enter an initial password of at least 8 characters.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave(needsPassword ? password : "");
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  const totalPages = Math.max(
    1,
    Math.ceil(activeMembers.length / MEMBERS_PER_PAGE),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const pageMembers = activeMembers.slice(
    (safeCurrentPage - 1) * MEMBERS_PER_PAGE,
    safeCurrentPage * MEMBERS_PER_PAGE,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-manager-title"
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2
              id="change-manager-title"
              className="text-lg font-bold text-slate-900"
            >
              Change Department Manager
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select an active member of {department.name}.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="min-h-0 overflow-y-auto p-5">
          {/* Search */}
          <div className="relative mb-3">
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
                onManagerChange("");
              }}
              placeholder="Search members by name or email..."
              aria-label="Search active members"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />
          </div>

          {/* Members table */}
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <div className="max-h-70 overflow-auto">
              <table className="w-full min-w-145 text-left">
                <thead className="sticky top-0 z-10 bg-slate-50">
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
                    const selected = newManagerId === String(member.id);

                    return (
                      <tr
                        key={member.id}
                        onClick={() => onManagerChange(String(member.id))}
                        className={`cursor-pointer transition ${
                          selected ? "bg-indigo-50/70" : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={(event) =>
                              onManagerChange(
                                event.target.checked ? String(member.id) : "",
                              )
                            }
                            onClick={(event) => event.stopPropagation()}
                            aria-label={`Select ${member.full_name} as manager`}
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
                          {department.name}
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
                        className="px-4 py-8 text-center text-sm text-slate-500"
                      >
                        No active members found in this department.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Showing{" "}
                {activeMembers.length === 0
                  ? 0
                  : (safeCurrentPage - 1) * MEMBERS_PER_PAGE + 1}
                –
                {Math.min(
                  safeCurrentPage * MEMBERS_PER_PAGE,
                  activeMembers.length,
                )}{" "}
                of {activeMembers.length} members
              </p>

              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={safeCurrentPage === 1}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="px-2 text-sm font-semibold text-slate-700">
                  {safeCurrentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  disabled={safeCurrentPage === totalPages}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>

        {(needsPassword || error) && (
          <div className="shrink-0 px-5 pb-4">
            {needsPassword && (
              <label className="block text-sm font-semibold text-slate-700">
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
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          </div>
        )}

        {/* Footer */}
        <div className="flex shrink-0 justify-end gap-3 border-t border-slate-100 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !selectedMember}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save Changes
          </button>
        </div>
      </section>
    </div>
  );
}
