import { CalendarDays, Clock, MapPin, Tag, Users } from "lucide-react";
import { formatEventDate, formatEventTime } from "../../../api/format";
import type { PublicEvent } from "../../../types/api";

/** The practical details, beside the description. */
function EventDetailsInfo({ event }: { event: PublicEvent }) {
  const details = [
    {
      label: "Date",
      value: formatEventDate(event.event_date),
      icon: CalendarDays,
    },
    { label: "Time", value: formatEventTime(event.event_date), icon: Clock },
    { label: "Place", value: event.location, icon: MapPin },
    {
      label: "Places",
      value: event.capacity === null ? "" : String(event.capacity),
      icon: Users,
    },
    { label: "Category", value: event.category, icon: Tag },
  ].filter((detail) => detail.value);

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <h2 className="font-display text-lg font-bold text-dark">
        Practical details
      </h2>
      <dl className="mt-4 space-y-4">
        {details.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex gap-3">
            <Icon size={19} className="mt-0.5 shrink-0 text-primary" />
            <div className="min-w-0">
              <dt className="text-sm text-slate-500">{label}</dt>
              <dd className="font-medium text-dark">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default EventDetailsInfo;
