import { ArrowRight, CalendarDays, Clock3, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useEvents } from "../../../data/eventsData";
import { initialDepartments } from "../../../data/departmentsData";
import { useLocalData } from "../../../data/localStore";

export default function UpcomingEventsSection() {
  const allEvents = useEvents();
  const [departments] = useLocalData("departments", initialDepartments);
  const today = new Date().toISOString().slice(0, 10);
  const events = allEvents
    .filter((event) => event.status === "upcoming" && event.eventDate >= today)
    .sort(
      (a, b) =>
        new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
    )
    .slice(0, 3);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));

  return (
    <section className="bg-gray-50 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-primary">
              What’s happening
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-dark sm:text-4xl">
              Upcoming events
            </h2>
            <p className="mt-3 max-w-2xl text-slate-600">
              Find your next workshop, meetup, or campus experience.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 py-2.5 text-sm font-semibold text-primary shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50"
          >
            View all events <ArrowRight size={16} />
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-primary">
              <CalendarDays size={23} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-800">
              No upcoming events right now
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Check back soon for new activities from your campus community.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-950/5"
              >
                <div className="relative flex h-44 items-end overflow-hidden bg-linear-to-br from-primary to-secondary p-5">
                  <div className="absolute -right-6 -top-10 h-36 w-36 rounded-full border border-white/20 bg-white/10" />
                  <div className="absolute -bottom-14 right-20 h-32 w-32 rounded-full border border-white/20" />
                  <div className="relative flex w-full items-end justify-between gap-3">
                    <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                      {departments.find(
                        (department) => department.id === event.departmentId,
                      )?.name ?? "Campus event"}
                    </span>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-sm">
                      <CalendarDays size={22} />
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-primary">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1">
                      {event.category}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
                      Upcoming
                    </span>
                  </div>
                  <h3 className="mb-2 text-xl font-bold leading-snug text-dark">
                    {event.title}
                  </h3>
                  <p className="mb-5 line-clamp-2 min-h-12 text-sm leading-6 text-slate-600">
                    {event.description}
                  </p>

                  <div className="space-y-2.5 border-t border-slate-100 pt-4 text-sm text-slate-500">
                    <p className="flex items-center gap-2.5">
                      <Clock3 size={16} className="shrink-0 text-indigo-400" />
                      {formatDate(event.eventDate)}
                    </p>
                    <p className="flex items-center gap-2.5">
                      <MapPin size={16} className="shrink-0 text-indigo-400" />
                      {event.location}
                    </p>
                  </div>

                  <Link
                    to={`/events/${event.id}`}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary transition group-hover:gap-3"
                  >
                    View details <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
