import { CalendarDays, MapPin, Users } from "lucide-react";
import { formatEventDate, formatEventTime } from "../../../api/format";
import type { ClubEvent } from "../../../types/api";
import CoverImage from "../../client/CoverImage";
import { eventCover } from "../../client/covers";
import StatusBadge from "../shared/StatusBadge";
import { card } from "../shared/styles";

/** The public event card, with the event's status. */
export default function AdminEventCard({ event }: { event: ClubEvent }) {
  const time = formatEventTime(event.event_date);

  return (
    <article className={`flex min-w-0 flex-col overflow-hidden ${card}`}>
      <div className="relative h-36">
        <CoverImage src={eventCover(event)} />
        <span className="absolute left-4 top-4 flex rounded-md bg-white">
          <StatusBadge status={event.status} />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm font-medium text-primary">{event.category}</p>
        <h3 className="font-display mt-1 text-lg font-bold leading-snug text-dark">
          {event.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
          {event.description || "No description available."}
        </p>

        <ul className="mt-auto space-y-2 pt-5 text-sm text-slate-600">
          <li className="flex items-center gap-2.5">
            <CalendarDays size={16} className="shrink-0 text-slate-400" />
            {formatEventDate(event.event_date, {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
            {time && `, ${time}`}
          </li>
          <li className="flex items-center gap-2.5">
            <MapPin size={16} className="shrink-0 text-slate-400" />
            {event.location || "Location not specified"}
          </li>
          <li className="flex items-center gap-2.5">
            <Users size={16} className="shrink-0 text-slate-400" />
            {event.capacity === null
              ? "Unlimited places"
              : `${event.capacity} places`}
          </li>
        </ul>
      </div>
    </article>
  );
}
