import type {
  ActivityAction,
  ApplicationStatus,
  EventStatus,
  MemberStatus,
} from "../../../types/api";

type Status = MemberStatus | EventStatus | ApplicationStatus | ActivityAction;

const neutral = "bg-slate-100 text-slate-700";
const good = "bg-emerald-50 text-emerald-800";
const bad = "bg-red-50 text-red-700";
const info = "bg-indigo-50 text-indigo-700";
const waiting = "bg-amber-100 text-amber-900";

const styles: Record<Status, string> = {
  active: good,
  inactive: neutral,
  upcoming: info,
  ongoing: "bg-accent text-dark",
  completed: neutral,
  cancelled: bad,
  pending: waiting,
  accepted: good,
  rejected: bad,
  Created: good,
  Updated: waiting,
  Deleted: bad,
  Published: info,
  Unpublished: neutral,
  Accepted: good,
  Rejected: bad,
  Replied: info,
  Restored: info,
};

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
}
