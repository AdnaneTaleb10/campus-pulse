
import { Eye } from "lucide-react";
import type {
    MembershipApplication,
} from "../../../data/applicationsData";

type Props = {
    applications: MembershipApplication[];
    onView: (application: MembershipApplication) => void;
};

function StatusBadge({
                         status,
                     }: {
    status: MembershipApplication["status"];
}) {
    const styles = {
        pending: "bg-amber-50 text-amber-700",
        accepted: "bg-green-50 text-green-700",
        rejected: "bg-red-50 text-red-700",
    };

    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status]}`}
        >
      {status}
    </span>
    );
}

export default function ApplicationsTable({
                                              applications,
                                              onView,
                                          }: Props) {
    return (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                        <th className="px-6 py-4 font-semibold">Applicant</th>
                        <th className="px-6 py-4 font-semibold">Phone</th>
                        <th className="px-6 py-4 font-semibold">Submitted</th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                        <th className="px-6 py-4 text-right font-semibold">
                            Action
                        </th>
                    </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                    {applications.map((application) => (
                        <tr
                            key={application.id}
                            className="transition hover:bg-gray-50"
                        >
                            <td className="px-6 py-4">
                                <p className="font-semibold text-gray-900">
                                    {application.fullName}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    {application.email}
                                </p>
                            </td>

                            <td className="px-6 py-4 text-gray-600">
                                {application.phone || "—"}
                            </td>

                            <td className="px-6 py-4 text-gray-600">
                                {new Date(
                                    application.submittedAt
                                ).toLocaleDateString()}
                            </td>

                            <td className="px-6 py-4">
                                <StatusBadge status={application.status} />
                            </td>

                            <td className="px-6 py-4 text-right">
                                <button
                                    type="button"
                                    onClick={() => onView(application)}
                                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-100"
                                >
                                    <Eye size={15} />
                                    Review
                                </button>
                            </td>
                        </tr>
                    ))}

                    {applications.length === 0 && (
                        <tr>
                            <td
                                colSpan={5}
                                className="px-6 py-12 text-center text-gray-500"
                            >
                                No applications found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
