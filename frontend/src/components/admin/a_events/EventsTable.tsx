import { CalendarDays, Pencil, Trash2 } from "lucide-react";
import { formatEventDate, formatEventTime } from "../../../api/format";
import type { ClubEvent } from "../../../types/api";
import CoverImage from "../../client/CoverImage";
import { eventCover } from "../../client/covers";
import EmptyState from "../shared/EmptyState";
import StatusBadge from "../shared/StatusBadge";
import {
  card,
  cell,
  headCell,
  iconButton,
  iconButtonDanger,
  tableHead,
  tableRow,
} from "../shared/styles";

type Props = {
  events: ClubEvent[];
  onEdit: (event: ClubEvent) => void;
  onDelete: (event: ClubEvent) => void;
};

export default function EventsTable({ events, onEdit, onDelete }: Props) {
  return (
    <div className={`overflow-hidden ${card}`}>
      <div className="stack-table-wrap">
        <table className="stack-table w-full text-left text-sm">
          <thead className={tableHead}>
            <tr>
              <th className={headCell}>Event</th>
              <th className={headCell}>Department</th>
              <th className={headCell}>Date</th>
              <th className={headCell}>Status</th>
              <th className={headCell}>Places</th>
              <th className={headCell}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {events.map((event) => (
              <tr key={event.id} className={tableRow}>
                <td className={cell}>
                  <div className="flex items-center gap-3">
                    <span className="relative block h-12 w-16 shrink-0 overflow-hidden rounded-lg">
                      <CoverImage src={eventCover(event)} />
                    </span>
                    <div>
                      <p className="font-semibold text-dark">{event.title}</p>
                      <p className="mt-0.5 text-slate-500">{event.category}</p>
                    </div>
                  </div>
                </td>

                <td data-label="Department" className={`${cell} text-slate-600`}>
                  {event.department_name ?? "Club-wide"}
                </td>

                <td data-label="Date" className={`${cell} text-slate-600`}>
                  <div className="whitespace-nowrap">
                    {formatEventDate(event.event_date, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                    <span className="block text-slate-500">
                      {formatEventTime(event.event_date)}
                    </span>
                  </div>
                </td>

                <td data-label="Status" className={cell}>
                  <StatusBadge status={event.status} />
                </td>

                <td data-label="Places" className={`${cell} text-slate-600`}>
                  {event.capacity ?? "Unlimited"}
                </td>

                <td className={cell}>
                  <div className="-mx-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onEdit(event)}
                      title="Edit event"
                      aria-label={`Edit ${event.title}`}
                      className={iconButton}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(event)}
                      title="Delete event"
                      aria-label={`Delete ${event.title}`}
                      className={iconButtonDanger}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {events.length === 0 && (
              <tr>
                <td colSpan={6}>
                  <EmptyState
                    icon={CalendarDays}
                    title="No events found"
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
