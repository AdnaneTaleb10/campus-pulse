import {
  formatEventDate,
  formatEventTime,
  isCurrentEvent,
} from "../../../api/format";
import type { ClubEvent } from "../../../types/api";
import CoverImage from "../../client/CoverImage";
import { eventCover } from "../../client/covers";

/** The nearest events, listed as on the public homepage. */
export default function NextEvents({ events }: { events: ClubEvent[] }) {
  const next = events
    .filter(isCurrentEvent)
    .sort((a, b) => a.event_date.localeCompare(b.event_date))
    .slice(0, 4);

  if (next.length === 0) {
    return <p className="text-sm text-slate-600">Nothing is scheduled.</p>;
  }

  return (
    <ul className="divide-y divide-slate-200">
      {next.map((event) => {
        const time = formatEventTime(event.event_date);

        return (
          <li
            key={event.id}
            className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0"
          >
            <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg">
              <CoverImage src={eventCover(event)} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-primary">
                {event.status === "ongoing"
                  ? "Happening now"
                  : formatEventDate(event.event_date, {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    }) + (time && `, ${time}`)}
              </p>
              <p className="mt-0.5 font-semibold leading-snug text-dark">
                {event.title}
              </p>
              <p className="mt-0.5 text-sm text-slate-500">
                {[event.department_name ?? "Whole club", event.location]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
