import { useState } from "react";
import { History } from "lucide-react";
import type { ActivityLog } from "../../../types/api";
import Avatar from "../shared/Avatar";
import EmptyState from "../shared/EmptyState";
import Pagination from "../shared/Pagination";
import StatusBadge from "../shared/StatusBadge";
import { card, cell, headCell, tableHead, tableRow } from "../shared/styles";

const PAGE_SIZE = 15;

export default function ActivityTable({ logs }: { logs: ActivityLog[] }) {
  const [page, setPage] = useState(1);
  const rows = logs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className={`overflow-hidden ${card}`}>
      <div className="stack-table-wrap">
        <table className="stack-table w-full text-left text-sm">
          <thead className={tableHead}>
            <tr>
              <th className={headCell}>Person</th>
              <th className={headCell}>Action</th>
              <th className={headCell}>Target</th>
              <th className={headCell}>Department</th>
              <th className={headCell}>Date and time</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {rows.map((log) => (
              <tr key={log.id} className={tableRow}>
                <td className={cell}>
                  <div className="flex items-center gap-3">
                    <Avatar name={log.actorName} />
                    <div>
                      <p className="font-semibold text-dark">{log.actorName}</p>
                      <p className="mt-0.5 text-slate-500">{log.actorRole}</p>
                    </div>
                  </div>
                </td>

                <td data-label="Action" className={cell}>
                  <StatusBadge status={log.action} />
                </td>

                <td data-label="Target" className={cell}>
                  <div>
                    <p className="font-medium text-slate-800">{log.target}</p>
                    <p className="mt-0.5 max-w-sm text-slate-500">
                      {log.description}
                    </p>
                  </div>
                </td>

                <td data-label="Department" className={`${cell} text-slate-600`}>
                  {log.departmentName || "Club-wide"}
                </td>

                <td data-label="Date" className={`${cell} text-slate-600`}>
                  <div>
                    {new Date(log.createdAt).toLocaleDateString()}
                    <span className="block text-slate-500">
                      {new Date(log.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </td>
              </tr>
            ))}

            {logs.length === 0 && (
              <tr>
                <td colSpan={5}>
                  <EmptyState
                    icon={History}
                    title="No activity found"
                    text="Actions by staff are recorded here."
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={logs.length}
        noun="actions"
        onChange={setPage}
      />
    </div>
  );
}
