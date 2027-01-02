import { CalendarDays, CircleCheck, CircleDashed } from "lucide-react";
import type { ClubEvent } from "../../../data/eventsData";

export default function EventStats({ events }: { events: ClubEvent[] }) {
  const stats = [
    {
      label: "Total Events",
      value: events.length,
      icon: CalendarDays,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      label: "Upcoming",
      value: events.filter((event) => event.status === "upcoming").length,
      icon: CircleDashed,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Completed",
      value: events.filter((event) => event.status === "completed").length,
      icon: CircleCheck,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {stat.value}
                </p>
              </div>
              <div className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                <Icon size={23} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
