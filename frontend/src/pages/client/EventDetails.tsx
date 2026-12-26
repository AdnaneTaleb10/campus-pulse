import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import EventDetailsHero from "../../components/client/event-details/EventDetailsHero";
import EventDetailsInfo from "../../components/client/event-details/EventDetailsInfo";
import EventOrganizer from "../../components/client/event-details/EventOrganizer";

type EventDetailsData = {
  id: number;
  title: string;
  description: string | null;
  category: string;
  event_date: string;
  location: string | null;
  capacity: number | null;
  status: string;
  department_name: string | null;
};

function EventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState<EventDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchEvent() {
      const eventId = Number(id);

      if (!Number.isInteger(eventId) || eventId <= 0) {
        setError("Invalid event.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/events/${eventId}`, {
          signal: controller.signal,
        });

        if (response.status === 404) {
          throw new Error("Event not found.");
        }

        if (!response.ok) {
          throw new Error("Unable to load event.");
        }

        const data: EventDetailsData = await response.json();
        setEvent(data);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load event. Please try again later.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchEvent();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <p className="py-24 text-center text-gray-500">
        Loading event details...
      </p>
    );
  }

  if (error || !event) {
    return (
      <section className="px-4 py-24 text-center">
        <h1 className="mb-3 text-2xl font-bold text-gray-800">
          {error || "Event not found."}
        </h1>

        <p className="mb-6 text-gray-500">
          The event may no longer be available.
        </p>

        <Link to="/events" className="font-medium text-primary hover:underline">
          Back to Events
        </Link>
      </section>
    );
  }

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
              description={event.description}
              eventDate={event.event_date}
              location={event.location}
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

export default EventDetails;
