import { Link, useParams } from "react-router-dom";
import EventDetailsHero from "../../components/client/event-details/EventDetailsHero";
import EventDetailsInfo from "../../components/client/event-details/EventDetailsInfo";
import EventOrganizer from "../../components/client/event-details/EventOrganizer";
import CoverImage from "../../components/client/CoverImage";
import { eventCover } from "../../components/client/covers";
import PublicEventCard from "../../components/client/c_events/PublicEventCard";
import { useApi } from "../../api/client";
import { isCurrentEvent } from "../../api/format";
import type { PublicEvent } from "../../types/api";
import LoadState from "../../components/shared/LoadState";

export default function EventDetails() {
  const { id } = useParams();
  const eventId = Number(id);
  const {
    data: event,
    error,
    loading,
    reload,
  } = useApi<PublicEvent>(
    Number.isInteger(eventId) ? `/events/${eventId}` : null,
  );
  const { data: allEvents } = useApi<PublicEvent[]>("/events");

  if (loading || (error && error !== "Event not found."))
    return <LoadState error={error} onRetry={reload} />;

  if (!event)
    return (
      <section className="px-4 py-24 text-center">
        <title>Event not found | CampusPulse</title>
        <h1 className="font-display mb-3 text-3xl font-bold text-dark">
          Event not found.
        </h1>
        <p className="mb-6 text-slate-600">
          It may have been cancelled or removed.
        </p>
        <Link to="/events" className="font-semibold text-primary underline">
          See all events
        </Link>
      </section>
    );

  // The same department first, then whatever is soonest.
  const related = (allEvents ?? [])
    .filter((other) => other.id !== event.id && isCurrentEvent(other))
    .sort(
      (a, b) =>
        Number(b.department_id === event.department_id) -
          Number(a.department_id === event.department_id) ||
        a.event_date.localeCompare(b.event_date),
    )
    .slice(0, 3);

  return (
    <>
      <title>{`${event.title} | CampusPulse`}</title>
      <EventDetailsHero event={event} />

      <section className="bg-indigo-50/60 py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_22rem] lg:gap-12 lg:px-8">
          {/* The photo takes up the height the description leaves. */}
          <div className="flex flex-col">
            <h2 className="font-display text-2xl font-bold text-dark">
              About this event
            </h2>
            <p className="mt-4 max-w-prose whitespace-pre-line text-lg leading-8 text-slate-700">
              {event.description ||
                "The organisers have not added a description yet."}
            </p>
            <div className="relative mt-8 aspect-video overflow-hidden rounded-xl lg:aspect-auto lg:min-h-72 lg:flex-1">
              <CoverImage src={eventCover(event)} />
            </div>
          </div>

          <div className="space-y-6">
            <EventDetailsInfo event={event} />
            <EventOrganizer departmentName={event.department_name} />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display mb-6 text-2xl font-bold text-dark">
              You might also like
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((other) => (
                <PublicEventCard key={other.id} event={other} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
