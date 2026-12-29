import { useEvents } from "../../../data/eventsData";
import { initialMembers } from "../../../data/ membersData";
import { initialDepartments } from "../../../data/departmentsData";
import { useLocalData } from "../../../data/localStore";

export default function StatisticsSection() {
  const events = useEvents();
  const [members] = useLocalData("members", initialMembers);
  const [departments] = useLocalData("departments", initialDepartments);
  const stats = [
    { value: String(departments.length), label: "Departments" },
    { value: String(events.filter((event) => event.status !== "cancelled").length), label: "Events" },
    { value: String(members.filter((member) => member.status === "active").length), label: "Active members" },
    { value: String(events.filter((event) => event.status === "upcoming").length), label: "Upcoming events" },
  ];
  return <section className="bg-white py-16"><div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 text-center sm:px-6 md:grid-cols-4 lg:px-8">{stats.map((stat) => <div key={stat.label}><h2 className="mb-2 text-4xl font-bold text-primary">{stat.value}</h2><p className="text-gray-600">{stat.label}</p></div>)}</div></section>;
}
