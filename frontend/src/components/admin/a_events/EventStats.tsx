import type { ClubEvent } from "../../../types/api";
import StatStrip from "../shared/StatStrip";

export default function EventStats({ events }: { events: ClubEvent[] }) {
  const count = (status: ClubEvent["status"]) =>
    events.filter((event) => event.status === status).length;

  return (
    <StatStrip
      stats={[
        { label: "events", value: events.length },
        { label: "upcoming", value: count("upcoming") },
        { label: "completed", value: count("completed") },
      ]}
    />
  );
}
