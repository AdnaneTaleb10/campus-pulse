import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import type { Department } from "../../../data/departmentsData";
import type { Member } from "../../../data/ membersData";
import { memberIsManager, type UserRecord } from "../../../data/usersData";

type Props = {
    isOpen: boolean;
    department: Department;
    allMembers: Member[];
    users: UserRecord[];
    newManagerId: string;
    onManagerChange: (id: string) => void;
    onClose: () => void;
    onSave: () => void;
};

const MEMBERS_PER_PAGE = 5;

export default function ChangeManagerModal({
    isOpen,
    department,
    allMembers,
    users,
    newManagerId,
    onManagerChange,
    onClose,
    onSave,
}: Props) {
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        if (!isOpen) return;
        setSearch("");
        setCurrentPage(1);
    }, [isOpen]);

    const activeMembers = useMemo(() => {
        const term = search.trim().toLowerCase();
        return allMembers.filter((member) =>
            member.departmentId === department.id &&
            member.status === "active" &&
            !memberIsManager(users, member.id) &&
            `${member.fullName} ${member.email}`.toLowerCase().includes(term)
        );
    }, [allMembers, department.id, search, users]);

    if (!isOpen) return null;

    const totalPages = Math.max(1, Math.ceil(activeMembers.length / MEMBERS_PER_PAGE));
    const pageMembers = activeMembers.slice((currentPage - 1) * MEMBERS_PER_PAGE, currentPage * MEMBERS_PER_PAGE);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="change-manager-title"
                className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                    <div>
                        <h2 id="change-manager-title" className="text-lg font-bold text-slate-900">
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

                <div className="p-6">
                    <div className="relative mb-4">
                        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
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
                            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                        />
                    </div>

                    <div className="overflow-hidden rounded-xl border border-slate-200">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[580px] text-left">
                                <thead className="bg-slate-50">
                                    <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        <th className="w-12 px-4 py-3"><span className="sr-only">Select</span></th>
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
                                                className={`cursor-pointer transition ${selected ? "bg-indigo-50/70" : "hover:bg-slate-50"}`}
                                            >
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={selected}
                                                        onChange={(event) => onManagerChange(event.target.checked ? String(member.id) : "")}
                                                        onClick={(event) => event.stopPropagation()}
                                                        aria-label={`Select ${member.fullName} as manager`}
                                                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="font-semibold text-slate-800">{member.fullName}</div>
                                                    <div className="mt-0.5 text-xs text-slate-500">{member.email}</div>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-slate-600">{department.name}</td>
                                                <td className="px-4 py-3">
                                                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Active</span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {pageMembers.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-4 py-12 text-center text-sm text-slate-500">
                                                No active members found in this department.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-slate-500">
                                Showing {activeMembers.length === 0 ? 0 : (currentPage - 1) * MEMBERS_PER_PAGE + 1}–{Math.min(currentPage * MEMBERS_PER_PAGE, activeMembers.length)} of {activeMembers.length} members
                            </p>
                            <div className="flex items-center justify-end gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                                    disabled={currentPage === 1}
                                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Previous
                                </button>
                                <span className="px-2 text-sm font-semibold text-slate-700">{currentPage} / {totalPages}</span>
                                <button
                                    type="button"
                                    onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                                    disabled={currentPage === totalPages}
                                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onSave}
                        disabled={!newManagerId || activeMembers.every((member) => String(member.id) !== newManagerId)}
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Save Changes
                    </button>
                </div>
            </section>
        </div>
    );
}
