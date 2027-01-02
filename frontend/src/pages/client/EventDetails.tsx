import { Link, useParams } from "react-router-dom";
import EventDetailsHero from "../../components/client/event-details/EventDetailsHero";
import EventDetailsInfo from "../../components/client/event-details/EventDetailsInfo";
import EventOrganizer from "../../components/client/event-details/EventOrganizer";
import { useApi } from "../../api/client";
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
  if (loading || (error && error !== "Event not found."))
    return <LoadState error={error} onRetry={reload} />;
  if (!event)
    return (
      <section className="px-4 py-24 text-center">
        <h1 className="mb-3 text-2xl font-bold text-gray-800">
          Event not found.
        </h1>
        <p className="mb-6 text-gray-500">
          The event may no longer be available.
        </p>
        <Link to="/events" className="font-medium text-primary hover:underline">
          Back to Events
        </Link>
      </section>
    );
  return (
    <>
      <EventDetailsHero
        title={event.title}
        category={event.category}
        status={event.status}
      />
      <section className="py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-3 sm:px-6 lg:px-8">
          <div className="lg:col-span-2">
            <EventDetailsInfo
              description={event.description ?? ""}
              eventDate={event.event_date}
              location={event.location ?? ""}
              capacity={event.capacity}
            />
          </div>
          <div>
            <EventOrganizer departmentName={event.department_name} />
          </div>
        </div>
      </section>
    </>
  );
}
