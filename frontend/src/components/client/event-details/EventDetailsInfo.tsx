import { CalendarDays, MapPin, Users } from "lucide-react";

type EventDetailsInfoProps = {
  description: string | null;
  eventDate: string;
  location: string | null;
  capacity: number | null;
};

function EventDetailsInfo({
  description,
  eventDate,
  location,
  capacity,
}: EventDetailsInfoProps) {
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${eventDate.split("T")[0]}T00:00:00`));

  const details = [
    {
      label: "Date",
      value: formattedDate,
      icon: CalendarDays,
      color: "text-primary",
      background: "bg-primary/10",
    },
    {
      label: "Venue",
      value: location || "Not specified",
      icon: MapPin,
      color: "text-secondary",
      background: "bg-secondary/10",
    },
    {
      label: "Capacity",
      value: capacity != null ? `${capacity} participants` : "Not specified",
      icon: Users,
      color: "text-green-600",
      background: "bg-green-100",
    },
  ];

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-lg">
      <div className="flex h-64 items-center justify-center bg-gradient-to-br from-primary to-secondary md:h-80">
        <CalendarDays
          size={80}
          className="text-white transition-transform duration-300 hover:scale-110"
        />
      </div>

      <div className="p-6 md:p-8">
        <h2 className="mb-4 text-2xl font-bold text-gray-800">
          About This Event
        </h2>

        <p className="mb-8 whitespace-pre-line leading-relaxed text-gray-600">
          {description || "No description available."}
        </p>

        <h2 className="mb-4 text-xl font-bold text-gray-800">
          Event Information
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {details.map((detail) => {
            const Icon = detail.icon;

            return (
              <div
                key={detail.label}
                className="flex items-center gap-4 rounded-xl bg-gray-50 p-4"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${detail.background}`}
                >
                  <Icon size={24} className={detail.color} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">{detail.label}</p>
                  <p className="font-semibold text-gray-800">{detail.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}

export default EventDetailsInfo;
