import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, MapPin } from "lucide-react";

type Event = {
  id: number;
  title: string;
  description: string;
  event_date: string;
  location: string;
  status: string;
  department_name: string;
};

function UpcomingEventsSection() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEvents() {
      try {
        const response = await fetch("/api/events");

        if (!response.ok) {
          throw new Error("Failed to fetch a_events.");
        }

        const data: Event[] = await response.json();

        const today = new Date().toISOString().split("T")[0];

        const upcomingEvents = data
          .filter(
            (event) => event.status === "upcoming" && event.event_date >= today,
          )
          .sort(
            (a, b) =>
              new Date(a.event_date).getTime() -
              new Date(b.event_date).getTime(),
          )
          .slice(0, 3);

        setEvents(upcomingEvents);
      } catch {
        setError("Unable to load upcoming a_events.");
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, []);

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(`${date}T00:00:00`));
  }

  return (
    <section className="bg-gray-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-dark md:text-4xl">
            Upcoming Events
          </h2>
          <p className="text-gray-600">
            Discover what's happening in our club.
          </p>
        </div>

        {loading && (
          <p className="text-center text-gray-500">Loading events...</p>
        )}

        {error && <p className="text-center text-red-500">{error}</p>}

        {!loading && !error && events.length === 0 && (
          <p className="text-center text-gray-500">
            No upcoming events at the moment.
          </p>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="overflow-hidden rounded-xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-40 items-center justify-center bg-linear-to-br from-primary to-secondary text-5xl text-white">
                  <CalendarDays size={48} />
                </div>

                <div className="p-6">
                  <p className="mb-3 text-sm font-semibold text-primary">
                    {event.department_name}
                  </p>

                  <h3 className="mb-3 text-xl font-bold text-dark">
                    {event.title}
                  </h3>

                  <p className="mb-5 line-clamp-2 text-gray-600">
                    {event.description}
                  </p>

                  <div className="mb-5 space-y-2 text-sm text-gray-500">
                    <p className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      {formatDate(event.event_date)}
                    </p>

                    <p className="flex items-center gap-2">
                      <MapPin size={16} />
                      {event.location}
                    </p>
                  </div>

                  <Link
                    to={`/events/${event.id}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    View Details →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            to="/events"
            className="inline-block rounded-full bg-primary px-8 py-3 font-semibold text-white transition hover:bg-secondary"
          >
            View All Events
          </Link>
        </div>
      </div>
    </section>
  );
}

export default UpcomingEventsSection;
