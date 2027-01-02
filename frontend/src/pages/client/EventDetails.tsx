import { Link, useParams } from "react-router-dom";
import EventDetailsHero from "../../components/client/event-details/EventDetailsHero";
import EventDetailsInfo from "../../components/client/event-details/EventDetailsInfo";
import EventOrganizer from "../../components/client/event-details/EventOrganizer";
import { useEvents } from "../../data/eventsData";
import { initialDepartments } from "../../data/departmentsData";
import { useLocalData } from "../../data/localStore";

export default function EventDetails() {
  const { id } = useParams();
  const events = useEvents();
  const [departments] = useLocalData("departments", initialDepartments);
  const eventId = Number(id);
  const event = events.find(
    (item) => item.id === eventId && item.status !== "cancelled",
  );
  const departmentName =
    departments.find((department) => department.id === event?.departmentId)
      ?.name ?? null;
  if (!Number.isInteger(eventId) || !event)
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
              description={event.description}
              eventDate={event.eventDate}
              location={event.location}
              capacity={event.capacity}
            />
          </div>
          <div>
            <EventOrganizer departmentName={departmentName} />
          </div>
        </div>
      </section>
    </>
  );
}
