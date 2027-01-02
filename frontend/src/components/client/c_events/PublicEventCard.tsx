import { CalendarDays, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { formatEventDate, formatEventTime } from "../../../api/format";
import type { PublicEvent } from "../../../types/api";
import CoverImage from "../CoverImage";
import { eventCover } from "../covers";

type Props = {
  event: PublicEvent;
};

const statusLabels: Partial<Record<PublicEvent["status"], string>> = {
  ongoing: "Happening now",
  completed: "Finished",
};

export default function PublicEventCard({ event }: Props) {
  const time = formatEventTime(event.event_date);
  const statusLabel = statusLabels[event.status];

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-indigo-300 hover:shadow-lg">
      <div className="relative h-44 overflow-hidden">
        <CoverImage
          src={eventCover(event)}
          className="transition duration-500 group-hover:scale-105"
        />
        {statusLabel && (
          <span
            className={`absolute left-4 top-4 rounded-md px-2.5 py-1 text-xs font-semibold ${
              event.status === "ongoing"
                ? "bg-accent text-dark"
                : "bg-white text-slate-700"
            }`}
          >
            {statusLabel}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm font-medium text-primary">
          {event.category === event.department_name
            ? event.category
            : `${event.category}, ${event.department_name ?? "whole club"}`}
        </p>

        <h3 className="font-display mt-1.5 text-xl font-bold leading-snug text-dark">
          {/* The link covers the whole card. */}
          <Link
            to={`/events/${event.id}`}
            className="after:absolute after:inset-0"
          >
            {event.title}
          </Link>
        </h3>

        {event.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
            {event.description}
          </p>
        )}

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
          {event.location && (
            <li className="flex items-center gap-2.5">
              <MapPin size={16} className="shrink-0 text-slate-400" />
              {event.location}
            </li>
          )}
          {event.capacity !== null && (
            <li className="flex items-center gap-2.5">
              <Users size={16} className="shrink-0 text-slate-400" />
              {event.capacity} places
            </li>
          )}
        </ul>
      </div>
    </article>
  );
}
