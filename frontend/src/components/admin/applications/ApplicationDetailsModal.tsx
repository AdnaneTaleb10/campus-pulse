
import { useState } from "react";
import {
    CheckCircle,
    XCircle,
    User,
    Mail,
    Phone,
    CalendarDays,
} from "lucide-react";

import type {
    MembershipApplication,
} from "../../../data/applicationsData";
import type { Department } from "../../../data/departmentsData";

type Props = {
    application: MembershipApplication;
    departments: Department[];
    onClose: () => void;
    onAccept: (departmentId: number) => void;
    onReject: () => void;
};

export default function ApplicationDetailsModal({
                                                    application,
                                                    departments,
                                                    onClose,
                                                    onAccept,
                                                    onReject,
                                                }: Props) {
    const [departmentId, setDepartmentId] = useState(
        application.departmentId?.toString() ?? ""
    );

    let answers: Record<string, unknown> = {};

    try {
        const parsed = application.answers
            ? JSON.parse(application.answers)
            : {};

        if (
            parsed &&
            typeof parsed === "object" &&
            !Array.isArray(parsed)
        ) {
            answers = parsed;
        }
    } catch {
        answers = {
            Answers: application.answers ?? "No answers provided.",
        };
    }

    const isPending = application.status === "pending";

    const inputClass =
        "mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            Application Review
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Review applicant information and make a decision.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
                        aria-label="Close"
                    >
                        ✕
                    </button>
                </div>

                <div className="space-y-6 p-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex items-center gap-3">
                            <User className="text-indigo-500" size={19} />
                            <div>
                                <p className="text-xs text-gray-500">Full name</p>
                                <p className="font-semibold text-gray-900">
                                    {application.fullName}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Mail className="text-indigo-500" size={19} />
                            <div>
                                <p className="text-xs text-gray-500">Email</p>
                                <p className="break-all font-semibold text-gray-900">
                                    {application.email}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Phone className="text-indigo-500" size={19} />
                            <div>
                                <p className="text-xs text-gray-500">Phone</p>
                                <p className="font-semibold text-gray-900">
                                    {application.phone || "Not provided"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <CalendarDays className="text-indigo-500" size={19} />
                            <div>
                                <p className="text-xs text-gray-500">Submitted</p>
                                <p className="font-semibold text-gray-900">
                                    {new Date(
                                        application.submittedAt
                                    ).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-3 font-semibold text-gray-900">
                            Application Answers
                        </h3>

                        <div className="space-y-3 rounded-xl bg-gray-50 p-4">
                            {Object.entries(answers).length > 0 ? (
                                Object.entries(answers).map(([key, value]) => (
                                    <div key={key}>
                                        <p className="text-xs font-semibold capitalize text-gray-500">
                                            {key.replace(/([A-Z])/g, " $1")}
                                        </p>

                                        <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">
                                            {typeof value === "string"
                                                ? value
                                                : JSON.stringify(value)}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500">
                                    No answers provided.
                                </p>
                            )}
                        </div>
                    </div>

                    {!isPending && (
                        <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                            This application has already been {application.status}.
                            {application.reviewedAt && (
                                <p className="mt-1">
                                    Reviewed on:{" "}
                                    {new Date(
                                        application.reviewedAt
                                    ).toLocaleDateString()}
                                </p>
                            )}
                        </div>
                    )}

                    {isPending && (
                        <div>
                            <label className="text-sm font-semibold text-gray-700">
                                Assign Department *
                            </label>

                            <select
                                required
                                value={departmentId}
                                onChange={(e) => setDepartmentId(e.target.value)}
                                className={inputClass}
                            >
                                <option value="">Select a department</option>

                                {departments.map((department) => (
                                    <option
                                        key={department.id}
                                        value={department.id}
                                    >
                                        {department.name}
                                    </option>
                                ))}
                            </select>

                            <p className="mt-2 text-xs text-gray-500">
                                A department must be selected before accepting the application.
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 px-6 py-5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                    >
                        Close
                    </button>

                    {isPending && (
                        <>
                            <button
                                type="button"
                                onClick={onReject}
                                className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                            >
                                <XCircle size={17} />
                                Reject
                            </button>

                            <button
                                type="button"
                                disabled={!departmentId}
                                onClick={() => onAccept(Number(departmentId))}
                                className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <CheckCircle size={17} />
                                Accept Application
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
