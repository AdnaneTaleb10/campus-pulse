import { ArrowRight, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import type { ClubEvent } from "../../../types/api";
import AdminEventCard from "../a_events/AdminEventCard";
import EmptyState from "../shared/EmptyState";
import { card, sectionTitle, textLink } from "../shared/styles";

type Props = {
  events: ClubEvent[];
  allEventsPath: string;
};

export default function DepartmentEvents({ events, allEventsPath }: Props) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className={sectionTitle}>Next events</h2>
        <Link
          to={allEventsPath}
          className={`inline-flex items-center gap-1.5 text-sm ${textLink}`}
        >
          View all events <ArrowRight size={15} />
        </Link>
      </div>

      {events.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={CalendarDays}
            title="No upcoming events"
            text="Upcoming events of this department will appear here."
          />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <AdminEventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </section>
  );
}
