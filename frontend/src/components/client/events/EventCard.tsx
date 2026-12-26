import { Link } from "react-router-dom";
import { CalendarDays, MapPin } from "lucide-react";

export type Event = {
  id: number;
  title: string;
  description: string;
  category: string;
  event_date: string;
  location: string;
  capacity: number;
  status: string;
  department_name: string;
};

type EventCardProps = {
  event: Event;
};

function EventCard({ event }: EventCardProps) {
  const isUpcoming =
    event.status === "upcoming" &&
    event.event_date >= new Date().toISOString().split("T")[0];

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(`${date}T00:00:00`));

  return (
    <article className="group overflow-hidden rounded-2xl bg-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br from-primary to-secondary">
        <CalendarDays
          size={64}
          className="text-white transition-transform duration-300 group-hover:scale-110"
        />

        <span
          className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-medium text-white ${
            isUpcoming ? "bg-green-500" : "bg-gray-500"
          }`}
        >
          {isUpcoming ? "Upcoming" : "Past"}
        </span>
      </div>

      <div className="p-6">
        <span className="mb-3 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          {event.category}
        </span>

        <h3 className="mb-2 text-xl font-bold text-gray-800 transition group-hover:text-primary">
          <Link to={`/events/${event.id}`}>{event.title}</Link>
        </h3>

        <p className="mb-4 line-clamp-2 text-sm text-gray-600">
          {event.description}
        </p>

        <div className="mb-4 space-y-3 text-sm text-gray-500">
          <p className="flex items-center gap-2">
            <CalendarDays size={16} />
            {formatDate(event.event_date)}
          </p>

          <p className="flex items-center gap-2">
            <MapPin size={16} />
            {event.location}
          </p>
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          <span className="text-sm text-gray-600">{event.department_name}</span>

          <Link
            to={`/events/${event.id}`}
            className="text-sm font-medium text-primary hover:underline"
          >
            View Details →
          </Link>
        </div>
      </div>
    </article>
  );
}

export default EventCard;
