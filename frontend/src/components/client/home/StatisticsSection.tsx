import { useApi } from "../../../api/client";
import { isCurrentEvent } from "../../../api/format";
import type { Department, PublicEvent } from "../../../types/api";

export default function StatisticsSection() {
  const eventsRequest = useApi<PublicEvent[]>("/events");
  const departmentsRequest = useApi<Department[]>("/departments");
  const totalsRequest = useApi<{ activeMembers: number }>("/stats");
  const requests = [eventsRequest, departmentsRequest, totalsRequest];
  const failed = requests.some((request) => request.error);
  const events = eventsRequest.data;

  const stats = [
    { value: totalsRequest.data?.activeMembers, label: "active members" },
    { value: departmentsRequest.data?.length, label: "departments" },
    { value: events?.length, label: "events organised" },
    {
      value: events?.filter(isCurrentEvent).length,
      label: "coming up or under way",
    },
  ];

  return (
    <section aria-label="The club in numbers" className="bg-dark text-white">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 border-t border-white/15 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
        {stats.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse py-7 pr-4">
            <dt className="text-sm text-indigo-200">{label}</dt>
            <dd
              data-stat
              className="font-display text-4xl font-bold tabular-nums text-accent"
            >
              {value ?? "–"}
            </dd>
          </div>
        ))}
      </dl>

      {failed && (
        <p role="alert" className="pb-6 text-center text-sm text-red-200">
          Some statistics couldn't be loaded.{" "}
          <button
            type="button"
            onClick={() => requests.forEach((request) => request.reload())}
            className="font-semibold underline"
          >
            Retry
          </button>
        </p>
      )}
    </section>
  );
}
