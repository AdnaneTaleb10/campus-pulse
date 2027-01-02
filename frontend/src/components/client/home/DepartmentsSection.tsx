import { useApi } from "../../../api/client";
import { isCurrentEvent } from "../../../api/format";
import type { Department, PublicEvent } from "../../../types/api";
import LoadState from "../../shared/LoadState";
import CoverImage from "../CoverImage";
import { departmentCover } from "../covers";

export default function DepartmentsSection() {
  const {
    data: departments,
    error,
    reload,
  } = useApi<Department[]>("/departments");
  const { data: events } = useApi<PublicEvent[]>("/events");

  return (
    <section
      id="departments"
      className="scroll-mt-16 bg-indigo-50/70 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-bold text-dark sm:text-4xl">
          Find your field
        </h2>
        <p className="mt-3 max-w-2xl text-lg leading-8 text-slate-600">
          Each department gathers members around one area of science or
          technology. You choose one when you apply, and you can attend events
          from all of them.
        </p>

        {!departments ? (
          <LoadState error={error} onRetry={reload} />
        ) : departments.length === 0 ? (
          <p className="mt-10 text-slate-600">
            Departments will be listed here once they are created.
          </p>
        ) : (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map(({ id, name, description }) => {
              const coming =
                events?.filter(
                  (event) =>
                    event.department_id === id && isCurrentEvent(event),
                ).length ?? 0;

              return (
                <li
                  key={id}
                  className="relative isolate flex min-h-60 flex-col justify-end overflow-hidden rounded-xl p-5 text-white"
                >
                  <div className="absolute inset-0 -z-10">
                    <CoverImage src={departmentCover(name, description)} />
                    <div className="absolute inset-0 bg-linear-to-t from-dark via-dark/80 to-dark/20" />
                  </div>
                  <h3 className="font-display text-xl font-bold">{name}</h3>
                  {description && (
                    <p className="mt-1.5 line-clamp-3 text-sm leading-6 text-indigo-100">
                      {description}
                    </p>
                  )}
                  {coming > 0 && (
                    <p className="mt-2 text-sm font-semibold text-accent">
                      {coming} {coming === 1 ? "event" : "events"} coming up
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
