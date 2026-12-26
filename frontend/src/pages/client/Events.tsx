import { useEffect, useMemo, useState } from "react";

import EventsHero from "../../components/client/events/EventsHero";
import EventsFilters from "../../components/client/events/EventsFilters";
import EventsGrid from "../../components/client/events/EventsGrid";
import EventsEmptyState from "../../components/client/events/EventsEmptyState";

import type { Event } from "../../components/client/events/EventCard";

function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEvents() {
      try {
        const response = await fetch("/api/events");

        if (!response.ok) {
          throw new Error("Failed to fetch events.");
        }

        const data: Event[] = await response.json();
        setEvents(data);
      } catch {
        setError("Unable to load events. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const searchTerm = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesSearch =
        event.title.toLowerCase().includes(searchTerm) ||
        (event.description ?? "").toLowerCase().includes(searchTerm) ||
        (event.department_name ?? "").toLowerCase().includes(searchTerm);

      const matchesCategory = !category || event.category === category;

      const eventStatus =
        event.status === "upcoming" && event.event_date >= today
          ? "upcoming"
          : "past";

      const matchesStatus = !status || eventStatus === status;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [events, search, category, status]);

  return (
    <>
      <EventsHero />

      <EventsFilters
        search={search}
        category={category}
        status={status}
        onSearchChange={setSearch}
        onCategoryChange={setCategory}
        onStatusChange={setStatus}
      />

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-6 text-gray-600">
            Showing {filteredEvents.length} event
            {filteredEvents.length !== 1 ? "s" : ""}
          </p>

          {loading ? (
            <p className="py-16 text-center text-gray-500">Loading events...</p>
          ) : error ? (
            <p className="py-16 text-center text-red-500">{error}</p>
          ) : filteredEvents.length === 0 ? (
            <EventsEmptyState />
          ) : (
            <EventsGrid events={filteredEvents} />
          )}
        </div>
      </section>
    </>
  );
}

export default Events;
