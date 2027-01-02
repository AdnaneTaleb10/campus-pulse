import { ClipboardList } from "lucide-react";
import type { MembershipApplication } from "../../../types/api";
import { formatDbDate } from "../../../api/format";
import EmailText from "../../shared/EmailText";
import Avatar from "../shared/Avatar";
import EmptyState from "../shared/EmptyState";
import StatusBadge from "../shared/StatusBadge";
import {
  buttonSecondary,
  card,
  cell,
  headCell,
  tableHead,
  tableRow,
} from "../shared/styles";

type Props = {
  applications: MembershipApplication[];
  onView: (application: MembershipApplication) => void;
};

export default function ApplicationsTable({ applications, onView }: Props) {
  return (
    <div className={`overflow-hidden ${card}`}>
      <div className="stack-table-wrap">
        <table className="stack-table w-full text-left text-sm">
          <thead className={tableHead}>
            <tr>
              <th className={headCell}>Applicant</th>
              <th className={headCell}>Phone</th>
              <th className={headCell}>Department</th>
              <th className={headCell}>Submitted</th>
              <th className={headCell}>Status</th>
              <th className={headCell}>
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {applications.map((application) => (
              <tr key={application.id} className={tableRow}>
                <td className={cell}>
                  <div className="flex items-center gap-3">
                    <Avatar name={application.full_name} />
                    <div className="min-w-0">
                      <p className="font-semibold text-dark">
                        {application.full_name}
                      </p>
                      <p className="mt-0.5 text-slate-500 wrap-anywhere">
                        <EmailText email={application.email} />
                      </p>
                    </div>
                  </div>
                </td>

                <td data-label="Phone" className={`${cell} text-slate-600`}>
                  {application.phone || "No phone"}
                </td>

                <td data-label="Department" className={`${cell} text-slate-600`}>
                  {application.department_name ?? "Not chosen"}
                </td>

                <td data-label="Submitted" className={`${cell} text-slate-600`}>
                  {formatDbDate(application.submitted_at)}
                </td>

                <td data-label="Status" className={cell}>
                  <StatusBadge status={application.status} />
                </td>

                <td className={`${cell} sm:text-right`}>
                  <button
                    type="button"
                    onClick={() => onView(application)}
                    className={`${buttonSecondary} py-2!`}
                  >
                    Review
                  </button>
                </td>
              </tr>
            ))}

            {applications.length === 0 && (
              <tr>
                <td colSpan={6}>
                  <EmptyState
                    icon={ClipboardList}
                    title="No applications found"
                    text="Try another search or status."
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
