import { useState } from "react";
import type { Member } from "../../../types/api";
import EmailText from "../../shared/EmailText";
import Pagination from "./Pagination";
import StatusBadge from "./StatusBadge";
import { fieldLabel, input, tableHead } from "./styles";

const PAGE_SIZE = 5;

type Props = {
  members: Member[];
  /** Id of the chosen member, or an empty string. */
  value: string;
  onChange: (value: string) => void;
  emptyText: string;
};

/** Table to choose one member, used to appoint a manager. */
export default function MemberPicker({
  members,
  value,
  onChange,
  emptyText,
}: Props) {
  const [page, setPage] = useState(1);
  const rows = members.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <table className="w-full text-left text-sm">
        <thead className={tableHead}>
          <tr>
            <th className="w-10 py-3 pl-4">
              <span className="sr-only">Select</span>
            </th>
            <th className="px-3 py-3 font-semibold">Member</th>
            <th className="px-3 py-3 font-semibold">Department</th>
            <th className="hidden px-3 py-3 font-semibold sm:table-cell">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {rows.map((member) => {
            const id = String(member.id);
            const selected = value === id;

            return (
              <tr
                key={member.id}
                onClick={() => onChange(id)}
                className={`cursor-pointer transition ${selected ? "bg-indigo-50" : "hover:bg-indigo-50/40"}`}
              >
                <td className="py-3 pl-4">
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={(event) =>
                      onChange(event.target.checked ? id : "")
                    }
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Select ${member.full_name} as manager`}
                    className="h-4 w-4 accent-primary"
                  />
                </td>
                <td className="px-3 py-3">
                  <p className="font-semibold text-dark">{member.full_name}</p>
                  <p className="mt-0.5 text-slate-500 wrap-anywhere">
                    <EmailText email={member.email} />
                  </p>
                </td>
                <td className="px-3 py-3 text-slate-600">
                  {member.department_name ?? "None"}
                </td>
                <td className="hidden px-3 py-3 sm:table-cell">
                  <StatusBadge status={member.status} />
                </td>
              </tr>
            );
          })}

          {members.length === 0 && (
            <tr>
              <td colSpan={4} className="px-5 py-10 text-center text-slate-600">
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={members.length}
        noun="members"
        onChange={setPage}
      />
    </div>
  );
}

/** Asked when the chosen member has never had a login. */
export function InitialPasswordField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className={`mt-5 ${fieldLabel}`}>
      Initial password for this manager *
      <input
        type="password"
        autoComplete="new-password"
        minLength={8}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="At least 8 characters"
        className={input}
      />
      <span className="mt-1.5 block text-sm font-normal text-slate-500">
        This member has no account yet. They will sign in with their email and
        this password.
      </span>
    </label>
  );
}
