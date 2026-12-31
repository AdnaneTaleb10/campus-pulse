
import {
    CalendarDays,
    Clock,
    MapPin,
} from "lucide-react";

import type { ClubEvent } from "../../../data/eventsData";

type Props = {
    events: ClubEvent[];
    onViewAll: () => void;
};

export default function DepartmentEvents({
                                             events,
                                             onViewAll,
                                         }: Props) {
    return (
        <section className="space-y-5">

            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Department Events
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        The 3 nearest upcoming events of this department.
                    </p>
                </div>

                <button
                    onClick={onViewAll}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                    View all events
                </button>
            </div>

            {events.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <CalendarDays
                        size={34}
                        className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 font-semibold text-slate-700">
                        No upcoming events
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                        Upcoming events created for this department will appear here.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-4">
                    {events.map((event) => (
                        <article
                            key={event.id}
                            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                                        {event.category}
                                    </span>

                                    <h3 className="mt-3 font-bold text-slate-900">
                                        {event.title}
                                    </h3>
                                </div>

                                <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                    {event.status}
                                </span>
                            </div>

                            <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                                {event.description ||
                                    "No description available."}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                                <span className="flex items-center gap-1.5">
                                    <Clock size={14} />
                                    {new Date(
                                        event.eventDate
                                    ).toLocaleString()}
                                </span>

                                <span className="flex items-center gap-1.5">
                                    <MapPin size={14} />
                                    {event.location ||
                                        "Location not specified"}
                                </span>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
