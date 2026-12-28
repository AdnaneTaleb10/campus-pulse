
import {
    CalendarDays,
    Clock,
    MapPin,
    Users,
} from "lucide-react";
import type { ClubEvent } from "../../../data/eventsData";

type Props = {
    event: ClubEvent;
};

export default function PublicEventCard({ event }: Props) {
    const date = new Date(event.eventDate);

    return (
        <article className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex h-40 items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-600">
                <CalendarDays size={52} className="text-white opacity-90" />
            </div>

            <div className="p-6">
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
          {event.category}
        </span>

                <h2 className="mt-4 text-xl font-bold text-gray-900">
                    {event.title}
                </h2>

                <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                    {event.description}
                </p>

                <div className="mt-5 space-y-3 border-t border-gray-100 pt-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                        <CalendarDays size={17} className="text-indigo-500" />
                        {date.toLocaleDateString("en-US", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                        })}
                    </div>

                    <div className="flex items-center gap-2">
                        <Clock size={17} className="text-indigo-500" />
                        {date.toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                    </div>

                    <div className="flex items-center gap-2">
                        <MapPin size={17} className="text-indigo-500" />
                        {event.location}
                    </div>

                    {event.capacity !== null && (
                        <div className="flex items-center gap-2">
                            <Users size={17} className="text-indigo-500" />
                            Capacity: {event.capacity} people
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
}
