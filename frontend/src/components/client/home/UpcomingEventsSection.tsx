import { Link } from "react-router-dom";
import { CalendarDays, MapPin } from "lucide-react";
import { useEvents } from "../../../data/eventsData";
import { initialDepartments } from "../../../data/departmentsData";
import { useLocalData } from "../../../data/localStore";

export default function UpcomingEventsSection() {
  const allEvents = useEvents();
  const [departments] = useLocalData("departments", initialDepartments);
  const today = new Date().toISOString().slice(0, 10);
  const events = allEvents.filter((event) => event.status === "upcoming" && event.eventDate >= today).sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()).slice(0, 3);
  const formatDate = (date: string) => new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric" }).format(new Date(date));
  return <section className="bg-gray-50 py-20"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="mb-12 text-center"><h2 className="mb-4 text-3xl font-bold text-dark md:text-4xl">Upcoming Events</h2><p className="text-gray-600">Discover what's happening in our club.</p></div>{events.length === 0 ? <p className="text-center text-gray-500">No upcoming events at the moment.</p> : <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{events.map((event) => <article key={event.id} className="overflow-hidden rounded-xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-lg"><div className="flex h-40 items-center justify-center bg-linear-to-br from-primary to-secondary text-5xl text-white"><CalendarDays size={48} /></div><div className="p-6"><p className="mb-3 text-sm font-semibold text-primary">{departments.find((department) => department.id === event.departmentId)?.name ?? "Club"}</p><h3 className="mb-3 text-xl font-bold text-dark">{event.title}</h3><p className="mb-5 line-clamp-2 text-gray-600">{event.description}</p><div className="mb-5 space-y-2 text-sm text-gray-500"><p className="flex items-center gap-2"><CalendarDays size={16} />{formatDate(event.eventDate)}</p><p className="flex items-center gap-2"><MapPin size={16} />{event.location}</p></div><Link to={`/events/${event.id}`} className="font-semibold text-primary hover:underline">View Details →</Link></div></article>)}</div>}<div className="mt-12 text-center"><Link to="/events" className="inline-block rounded-full bg-primary px-8 py-3 font-semibold text-white transition hover:bg-secondary">View All Events</Link></div></div></section>;
}
