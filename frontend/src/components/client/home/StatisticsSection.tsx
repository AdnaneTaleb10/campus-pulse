import { Building2, CalendarDays, Sparkles, Users } from "lucide-react";
import { useEvents } from "../../../data/eventsData";
import { initialMembers } from "../../../data/ membersData";
import { initialDepartments } from "../../../data/departmentsData";
import { useLocalData } from "../../../data/localStore";

export default function StatisticsSection() {
  const events = useEvents();
  const [members] = useLocalData("members", initialMembers);
  const [departments] = useLocalData("departments", initialDepartments);
  const stats = [
    {
      value: String(departments.length),
      label: "Departments",
      icon: Building2,
    },
    {
      value: String(
        events.filter((event) => event.status !== "cancelled").length,
      ),
      label: "Events",
      icon: CalendarDays,
    },
    {
      value: String(
        members.filter((member) => member.status === "active").length,
      ),
      label: "Active members",
      icon: Users,
    },
    {
      value: String(
        events.filter((event) => event.status === "upcoming").length,
      ),
      label: "Upcoming events",
      icon: Sparkles,
    },
  ];

  return (
    <section className="relative z-10 -mt-7 bg-gray-50 pb-8">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 sm:gap-5 sm:px-6 md:grid-cols-4 lg:px-8">
        {stats.map(({ value, label, icon: Icon }) => (
          <article
            key={label}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-lg shadow-slate-900/5 sm:p-6"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-primary sm:h-11 sm:w-11">
              <Icon size={21} />
            </div>
            <p className="text-2xl font-bold tracking-tight text-dark sm:text-3xl">
              {value}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
              {label}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
