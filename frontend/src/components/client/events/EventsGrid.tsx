import EventCard, { type Event } from "./EventCard";

type EventsGridProps = {
  events: Event[];
};

function EventsGrid({ events }: EventsGridProps) {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

export default EventsGrid;
