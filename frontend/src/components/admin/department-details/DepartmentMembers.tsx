
import {
    Users,
    Search,
    Mail,
    CheckCircle2,
    Circle,
    ArrowLeft,
} from "lucide-react";

import type { Member } from "../../../data/ membersData";
import FilterDropdown from "../../shared/FilterDropdown";

type Props = {
    departmentMembers: Member[];
    filteredMembers: Member[];
    currentMembers: Member[];
    currentPage: number;
    totalPages: number;
    startIndex: number;
    membersPerPage: number;
    visiblePages: number[];
    onPageChange: (page: number) => void;
    search: string;
    onSearchChange: (value: string) => void;
    statusFilter: string;
    onStatusFilterChange: (value: string) => void;
};

export default function DepartmentMembers({
                                              departmentMembers,
                                              filteredMembers,
                                              currentMembers,
                                              currentPage,
                                              totalPages,
                                              startIndex,
                                              membersPerPage,
                                              visiblePages,
                                              onPageChange,
                                              search,
                                              onSearchChange,
                                              statusFilter,
                                              onStatusFilterChange,
                                          }: Props) {
    return (
        <section className="space-y-5">

            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Department Members
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Members belonging to this department.
                    </p>
                </div>
            </div>

            {departmentMembers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <Users
                        size={34}
                        className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 font-semibold text-slate-700">
                        No members yet
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                        Members assigned to this department will appear here.
                    </p>
                </div>
            ) : (
                <>
                    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
                        <div className="relative flex-1">
                            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => onSearchChange(event.target.value)}
                                placeholder="Search members by name or email..."
                                aria-label="Search department members"
                                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                            />
                        </div>
                        <FilterDropdown
                            value={statusFilter}
                            onChange={onStatusFilterChange}
                            label="Status"
                            className="w-full sm:w-48"
                            options={[
                                { label: "All statuses", value: "all" },
                                { label: "Active", value: "active" },
                                { label: "Inactive", value: "inactive" },
                            ]}
                        />
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left">

                            <thead className="bg-slate-50">
                            <tr className="text-xs uppercase tracking-wide text-slate-500">
                                <th className="px-6 py-4 font-semibold">
                                    Member
                                </th>

                                <th className="px-6 py-4 font-semibold">
                                    Email
                                </th>

                                <th className="px-6 py-4 font-semibold">
                                    Joined
                                </th>

                                <th className="px-6 py-4 font-semibold">
                                    Status
                                </th>
                            </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                            {currentMembers.map((member) => (
                                <tr
                                    key={member.id}
                                    className="transition hover:bg-slate-50"
                                >
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
                                                {member.fullName.charAt(0)}
                                            </div>

                                            <span className="text-sm font-semibold text-slate-800">
                                                    {member.fullName}
                                                </span>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-sm text-slate-500">
                                            <span className="flex items-center gap-2">
                                                <Mail size={14} />
                                                {member.email}
                                            </span>
                                    </td>

                                    <td className="px-6 py-4 text-sm text-slate-500">
                                        {new Date(
                                            member.joinedAt
                                        ).toLocaleDateString()}
                                    </td>

                                    <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                                    member.status === "active"
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-slate-100 text-slate-600"
                                                }`}
                                            >
                                                {member.status === "active" ? (
                                                    <CheckCircle2 size={13} />
                                                ) : (
                                                    <Circle size={13} />
                                                )}

                                                {member.status}
                                            </span>
                                    </td>
                                </tr>
                            ))}
                            {filteredMembers.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-sm text-slate-500">
                                        No members match your search or status filter.
                                    </td>
                                </tr>
                            )}
                            </tbody>

                        </table>
                    </div>

                    {/* Professional Pagination */}
                    <div className="flex flex-col gap-4 border-t border-slate-100 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

                        {/* Results information */}
                        <div className="text-sm text-slate-500">
                            Showing{" "}
                            <span className="font-semibold text-slate-900">
                                {filteredMembers.length === 0 ? 0 : startIndex + 1}
                            </span>
                            {" - "}
                            <span className="font-semibold text-slate-900">
                                {Math.min(
                                    startIndex + membersPerPage,
                                    filteredMembers.length
                                )}
                            </span>
                            {" of "}
                            <span className="font-semibold text-slate-900">
                                {filteredMembers.length}
                            </span>
                            {" members"}
                        </div>

                        {/* Navigation */}
                        <div className="flex items-center justify-end gap-1.5">

                            {/* Previous */}
                            <button
                                onClick={() =>
                                    onPageChange(
                                        Math.max(1, currentPage - 1)
                                    )
                                }
                                disabled={currentPage === 1}
                                className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                            >
                                <ArrowLeft size={15} />
                                <span className="hidden sm:inline">
                                    Previous
                                </span>
                            </button>

                            {/* Page numbers */}
                            {visiblePages.map((page, index) => {
                                const previousPage =
                                    visiblePages[index - 1];

                                return (
                                    <span
                                        key={page}
                                        className="flex items-center gap-1.5"
                                    >
                                        {previousPage &&
                                            page - previousPage > 1 && (
                                                <span className="px-1 text-sm text-slate-400">
                                                    ...
                                                </span>
                                            )}

                                        <button
                                            onClick={() => onPageChange(page)}
                                            aria-current={
                                                currentPage === page
                                                    ? "page"
                                                    : undefined
                                            }
                                            className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${
                                                currentPage === page
                                                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                                                    : "border border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50"
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    </span>
                                );
                            })}

                            {/* Next */}
                            <button
                                onClick={() =>
                                    onPageChange(
                                        Math.min(totalPages, currentPage + 1)
                                    )
                                }
                                disabled={currentPage === totalPages}
                                className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                            >
                                <span className="hidden sm:inline">
                                    Next
                                </span>

                                <ArrowLeft
                                    size={15}
                                    className="rotate-180"
                                />
                            </button>

                        </div>
                    </div>
                    </div>
                </>
            )}
        </section>
    );
}
