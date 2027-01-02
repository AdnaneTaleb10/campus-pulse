import { Link } from "react-router-dom";
import { formatEventDate } from "../../../api/format";
import type { PublicEvent } from "../../../types/api";
import PageHero from "../PageHero";
import { eventCover } from "../covers";

const statusLabels: Record<PublicEvent["status"], string> = {
  upcoming: "Upcoming",
  ongoing: "Happening now",
  completed: "Finished",
  cancelled: "Cancelled",
};

function EventDetailsHero({ event }: { event: PublicEvent }) {
  return (
    <PageHero
      image={eventCover(event)}
      title={event.title}
      top={
        <nav aria-label="Breadcrumb" className="mb-auto pb-8 text-sm">
          <Link to="/events" className="text-indigo-100 hover:underline">
            Events
          </Link>
          <span className="mx-2 text-indigo-300">/</span>
          <span className="text-indigo-200">{event.category}</span>
        </nav>
      }
    >
      <p className="mt-4 flex flex-wrap items-center gap-3 text-lg text-indigo-100">
        <span className="rounded-md bg-accent px-2.5 py-1 text-sm font-semibold text-dark">
          {statusLabels[event.status]}
        </span>
        {formatEventDate(event.event_date)}
      </p>
    </PageHero>
  );
}

export default EventDetailsHero;
