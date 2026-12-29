
import { CalendarDays, Search } from "lucide-react";
import { useMemo, useState } from "react";
import PublicEventCard from "../../components/client/c_events/PublicEventCard";
import { useEvents } from "../../data/eventsData";

export default function Events() {
    const events = useEvents();
    const [search, setSearch] = useState("");

    const visibleEvents = useMemo(() => {
        return events.filter(
            (event) =>
                event.status !== "cancelled" &&
                `${event.title} ${event.category} ${event.location}`
                    .toLowerCase()
                    .includes(search.toLowerCase())
        );
    }, [events, search]);

    return (
        <main className="min-h-screen bg-gray-50 px-6 py-16">
            <div className="mx-auto max-w-7xl">
                <div className="text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                        <CalendarDays size={28} />
                    </div>

                    <h1 className="mt-5 text-4xl font-bold text-gray-900">
                        Club Events
                    </h1>

                    <p className="mx-auto mt-3 max-w-2xl text-gray-500">
                        Discover the latest workshops, conferences and activities
                        organized by our scientific club.
                    </p>
                </div>

                <div className="mx-auto mt-10 max-w-xl">
                    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
                        <Search size={20} className="text-gray-400" />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search events..."
                            className="w-full bg-transparent text-sm outline-none"
                        />
                    </div>
                </div>

                <div className="mt-10">
                    {visibleEvents.length > 0 ? (
                        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                            {visibleEvents.map((event) => (
                                <PublicEventCard key={event.id} event={event} />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
                            <CalendarDays
                                size={40}
                                className="mx-auto text-gray-300"
                            />

                            <h2 className="mt-4 text-lg font-semibold text-gray-700">
                                No events found
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                There are currently no published events matching your search.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
