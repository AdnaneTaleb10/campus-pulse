import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useApi } from "../../../api/client";
import {
  formatEventDate,
  formatEventTime,
  isCurrentEvent,
} from "../../../api/format";
import type { PublicEvent } from "../../../types/api";
import LoadState from "../../shared/LoadState";
import CoverImage from "../CoverImage";
import { eventCover } from "../covers";

export default function UpcomingEventsSection() {
  const { data, error, reload } = useApi<PublicEvent[]>("/events");
  const [next, ...others] = (data ?? [])
    .filter(isCurrentEvent)
    .sort((a, b) => a.event_date.localeCompare(b.event_date))
    .slice(0, 5);

  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-bold text-dark sm:text-4xl">
            Next on the calendar
          </h2>
          <Link
            to="/events"
            className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
          >
            All events <ArrowRight size={17} />
          </Link>
        </div>

        {!data ? (
          <LoadState error={error} onRetry={reload} />
        ) : !next ? (
          <p className="rounded-xl bg-indigo-50 p-8 text-slate-600">
            Nothing is scheduled at the moment. New events appear here as soon
            as a department announces them.
          </p>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
            <Link
              to={`/events/${next.id}`}
              className="group relative isolate flex min-h-96 flex-col justify-end overflow-hidden rounded-xl p-6 text-white sm:p-8"
            >
              <div className="absolute inset-0 -z-10">
                <CoverImage
                  src={eventCover(next)}
                  className="transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-linear-to-t from-dark via-dark/70 to-transparent" />
              </div>
              <p className="font-semibold text-accent">
                {next.status === "ongoing"
                  ? "Happening now"
                  : formatEventDate(next.event_date)}
              </p>
              <h3 className="font-display mt-2 text-2xl font-bold text-balance sm:text-3xl">
                {next.title}
              </h3>
              {next.description && (
                <p className="mt-3 line-clamp-2 max-w-xl leading-7 text-indigo-100">
                  {next.description}
                </p>
              )}
              <p className="mt-4 text-sm text-indigo-200">
                {[next.department_name ?? "Whole club", next.location]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </Link>

            <ul className="divide-y divide-slate-200 self-center">
              {others.map((event) => (
                <li key={event.id}>
                  <Link
                    to={`/events/${event.id}`}
                    className="group flex items-center gap-4 py-4"
                  >
                    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg sm:w-28">
                      <CoverImage src={eventCover(event)} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-primary">
                        {formatEventDate(event.event_date, {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}
                        {formatEventTime(event.event_date) &&
                          `, ${formatEventTime(event.event_date)}`}
                      </p>
                      <h3 className="mt-0.5 font-semibold leading-snug text-dark group-hover:underline">
                        {event.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {event.department_name ?? "Whole club"}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
