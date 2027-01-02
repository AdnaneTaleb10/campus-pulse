import { Users } from "lucide-react";

import type { Member } from "../../../types/api";
import { formatDbDate } from "../../../api/format";
import FilterDropdown from "../../shared/FilterDropdown";
import EmailText from "../../shared/EmailText";
import Avatar from "../shared/Avatar";
import EmptyState from "../shared/EmptyState";
import Pagination from "../shared/Pagination";
import SearchInput from "../shared/SearchInput";
import StatusBadge from "../shared/StatusBadge";
import {
  card,
  cell,
  headCell,
  sectionTitle,
  tableHead,
  tableRow,
} from "../shared/styles";

type Props = {
  /** Those matching the search and filter. */
  members: Member[];
  hasMembers: boolean;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
};

export default function DepartmentMembers({
  members,
  hasMembers,
  page,
  pageSize,
  onPageChange,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: Props) {
  return (
    <section className="space-y-4">
      <h2 className={sectionTitle}>Members</h2>

      {!hasMembers ? (
        <div className={card}>
          <EmptyState
            icon={Users}
            title="No members yet"
            text="Members assigned to this department will appear here."
          />
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <SearchInput
              value={search}
              onChange={onSearchChange}
              placeholder="Search by name or email"
              label="Search department members"
            />
            <FilterDropdown
              value={statusFilter}
              onChange={onStatusFilterChange}
              label="Status"
              className="sm:w-48"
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
                    <th className={headCell}>Email</th>
                    <th className={headCell}>Joined</th>
                    <th className={headCell}>Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {members
                    .slice((page - 1) * pageSize, page * pageSize)
                    .map((member) => (
                      <tr key={member.id} className={tableRow}>
                        <td className={cell}>
                          <div className="flex items-center gap-3">
                            <Avatar name={member.full_name} />
                            <span className="font-semibold text-dark">
                              {member.full_name}
                            </span>
                          </div>
                        </td>

                        <td
                          data-label="Email"
                          className={`${cell} text-slate-600`}
                        >
                          <span className="wrap-anywhere">
                            <EmailText email={member.email} />
                          </span>
                        </td>

                        <td
                          data-label="Joined"
                          className={`${cell} text-slate-600`}
                        >
                          {formatDbDate(member.joined_at)}
                        </td>

                        <td data-label="Status" className={cell}>
                          <StatusBadge status={member.status} />
                        </td>
                      </tr>
                    ))}

                  {members.length === 0 && (
                    <tr>
                      <td colSpan={4}>
                        <EmptyState
                          icon={Users}
                          title="No members found"
                          text="Try changing your search or status filter."
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              page={page}
              pageSize={pageSize}
              total={members.length}
              noun="members"
              onChange={onPageChange}
            />
          </div>
        </>
      )}
    </section>
  );
}
