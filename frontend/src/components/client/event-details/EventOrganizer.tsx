import { Link } from "react-router-dom";

type EventOrganizerProps = {
  departmentName: string | null;
};

function EventOrganizer({ departmentName }: EventOrganizerProps) {
  return (
    <aside className="rounded-xl bg-dark p-6 text-white">
      <h2 className="text-sm text-indigo-200">Organised by</h2>
      <p className="font-display mt-1 text-lg font-bold">
        {departmentName ? `${departmentName} department` : "The whole club"}
      </p>
      <p className="mt-3 text-sm leading-6 text-indigo-100">
        Want to help prepare events like this one?
      </p>
      <Link
        to="/apply"
        className="mt-4 inline-block rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-dark transition hover:bg-amber-400"
      >
        Join the club
      </Link>
    </aside>
  );
}

export default EventOrganizer;
