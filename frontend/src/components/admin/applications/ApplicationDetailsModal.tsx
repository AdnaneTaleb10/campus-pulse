import { useState } from "react";
import { Building2, CalendarDays, Mail, Phone } from "lucide-react";

import type { Department, MembershipApplication } from "../../../types/api";
import { formatDbDate } from "../../../api/format";
import FormSelect from "../../shared/FormSelect";
import Modal from "../shared/Modal";
import StatusBadge from "../shared/StatusBadge";
import { buttonPrimary, buttonSecondary, fieldLabel } from "../shared/styles";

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
    application.department_id?.toString() ?? "",
  );

  let answers: Record<string, unknown> = {};

  try {
    const parsed = application.answers ? JSON.parse(application.answers) : {};

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      answers = parsed;
    }
  } catch {
    answers = {
      Answers: application.answers ?? "No answers provided.",
    };
  }

  const isPending = application.status === "pending";

  const facts = [
    { label: "Email", value: application.email, icon: Mail },
    {
      label: "Phone",
      value: application.phone || "Not provided",
      icon: Phone,
    },
    {
      label: "Submitted",
      value: formatDbDate(application.submitted_at),
      icon: CalendarDays,
    },
    {
      label: "Preferred department",
      value: application.department_name ?? "Not chosen",
      icon: Building2,
    },
  ];

  return (
    <Modal
      title={application.full_name}
      intro="Membership application"
      closeOnBackdrop
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={buttonSecondary}>
            Close
          </button>

          {isPending && (
            <>
              <button
                type="button"
                onClick={onReject}
                className={`${buttonSecondary} text-red-700!`}
              >
                Reject
              </button>

              <button
                type="button"
                disabled={!departmentId}
                onClick={() => onAccept(Number(departmentId))}
                className={buttonPrimary}
              >
                Accept application
              </button>
            </>
          )}
        </>
      }
    >
      <div className="space-y-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          {facts.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex gap-3">
              <Icon size={19} className="mt-0.5 shrink-0 text-primary" />
              <div className="min-w-0">
                <dt className="text-sm text-slate-500">{label}</dt>
                <dd className="font-medium text-dark wrap-anywhere">{value}</dd>
              </div>
            </div>
          ))}
        </dl>

        <section>
          <h3 className="font-display text-lg font-bold text-dark">Answers</h3>

          <dl className="mt-3 space-y-4 rounded-xl bg-indigo-50/60 p-4">
            {Object.entries(answers).map(([key, value]) => (
              <div key={key}>
                <dt className="text-sm text-slate-500 first-letter:uppercase">
                  {key.replace(/([A-Z])/g, " $1")}
                </dt>
                <dd className="mt-1 whitespace-pre-wrap leading-7 text-slate-800 wrap-anywhere">
                  {typeof value === "string" ? value : JSON.stringify(value)}
                </dd>
              </div>
            ))}
            {Object.keys(answers).length === 0 && (
              <p className="text-sm text-slate-600">No answers provided.</p>
            )}
          </dl>
        </section>

        {isPending ? (
          <div>
            <p className={fieldLabel}>Assign department *</p>
            <FormSelect
              label="Assign department"
              required
              value={departmentId}
              onChange={setDepartmentId}
              placeholder="Select a department"
              options={departments.map((department) => ({
                label: department.name,
                value: String(department.id),
              }))}
            />
            <p className="mt-1.5 text-sm text-slate-500">
              The new member joins this department when you accept.
            </p>
          </div>
        ) : (
          <p className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <StatusBadge status={application.status} />
            {application.reviewed_at &&
              `Reviewed on ${formatDbDate(application.reviewed_at)}`}
          </p>
        )}
      </div>
    </Modal>
  );
}
