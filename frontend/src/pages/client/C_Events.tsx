import { useMemo, useState } from "react";
import lecture from "../../assets/images/site/lecture.webp";
import PublicEventCard from "../../components/client/c_events/PublicEventCard";
import PublicEventFilters from "../../components/client/c_events/PublicEventFilters";
import PageHero from "../../components/client/PageHero";
import LoadState from "../../components/shared/LoadState";
import { useApi } from "../../api/client";
import { isCurrentEvent } from "../../api/format";
import type { PublicEvent } from "../../types/api";

export default function Events() {
  const { data, error, reload } = useApi<PublicEvent[]>("/events");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [period, setPeriod] = useState("all");

  const groups = useMemo(() => {
    const term = search.trim().toLowerCase();
    const matching = (data ?? []).filter(
      (event) =>
        (category === "all" || event.category === category) &&
        `${event.title} ${event.category} ${event.department_name ?? ""} ${event.location ?? ""}`
          .toLowerCase()
          .includes(term),
    );
    const byDate = (a: PublicEvent, b: PublicEvent) =>
      a.event_date.localeCompare(b.event_date);

    return [
      {
        key: "current",
        title: "Coming up",
        events: matching.filter(isCurrentEvent).sort(byDate),
      },
      {
        key: "past",
        title: "Past events",
        events: matching
          .filter((event) => !isCurrentEvent(event))
          .sort((a, b) => byDate(b, a)),
      },
    ].filter(
      (group) =>
        group.events.length > 0 && (period === "all" || period === group.key),
    );
  }, [data, search, category, period]);

  return (
    <>
      <title>Events | CampusPulse</title>
      <PageHero image={lecture} title="Events">
        <p className="mt-4 max-w-2xl text-lg leading-8 text-indigo-100">
          Workshops, talks, competitions and projects from every department.
          Choose one that makes you curious.
        </p>
      </PageHero>

      <section className="bg-indigo-50/60 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PublicEventFilters
            search={search}
            category={category}
            period={period}
            onSearchChange={setSearch}
            onCategoryChange={setCategory}
            onPeriodChange={setPeriod}
          />

          {!data ? (
            <LoadState error={error} onRetry={reload} />
          ) : groups.length > 0 ? (
            groups.map((group) => (
              <div key={group.key} className="mt-10">
                <h2 className="font-display mb-5 text-2xl font-bold text-dark">
                  {group.title}
                </h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {group.events.map((event) => (
                    <PublicEventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="mt-10 rounded-xl bg-white p-10 text-center">
              <h2 className="text-lg font-semibold text-dark">
                {data.length === 0
                  ? "No events have been announced yet"
                  : "No events match these filters"}
              </h2>
              <p className="mt-2 text-slate-600">
                {data.length === 0
                  ? "They appear here as soon as a department publishes one."
                  : "Try another word, category or period."}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
