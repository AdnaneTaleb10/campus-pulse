import { useMemo, useState } from "react";

import EventsHero from "../../components/client/events/EventsHero";
import EventsFilters from "../../components/client/events/EventsFilters";
import EventsGrid from "../../components/client/events/EventsGrid";
import EventsEmptyState from "../../components/client/events/EventsEmptyState";
import { useEvents } from "../../data/eventsData";
import { initialDepartments } from "../../data/departmentsData";
import { useLocalData } from "../../data/localStore";

import type { Event } from "../../components/client/events/EventCard";

function Events() {
  const demoEvents = useEvents();
  const [departments] = useLocalData("departments", initialDepartments);
  const events: Event[] = demoEvents
    .map((event) => ({
      id: event.id,
      title: event.title,
      description: event.description ?? "",
      category: event.category,
      event_date: event.eventDate.split("T")[0],
      location: event.location ?? "",
      capacity: event.capacity ?? 0,
      status: event.status,
      department_name:
        departments.find((department) => department.id === event.departmentId)
          ?.name ?? "",
    }))
    .filter((event) => event.status !== "cancelled");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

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

          {filteredEvents.length === 0 ? (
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
