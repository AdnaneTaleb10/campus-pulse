
import { CalendarDays, Eye, EyeOff } from "lucide-react";
import type { ClubEvent } from "../../../data/eventsData";

type Props = {
    events: ClubEvent[];
};

export default function EventStats({ events }: Props) {
    const published = events.filter((event) => event.isPublished).length;
    const drafts = events.filter((event) => !event.isPublished).length;

    const stats = [
        {
            label: "Total Events",
            value: events.length,
            icon: CalendarDays,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
        },
        {
            label: "Published",
            value: published,
            icon: Eye,
            color: "text-green-600",
            bg: "bg-green-50",
        },
        {
            label: "Drafts",
            value: drafts,
            icon: EyeOff,
            color: "text-amber-600",
            bg: "bg-amber-50",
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
