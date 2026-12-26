import { Link } from "react-router-dom";

type EventDetailsHeroProps = {
  title: string;
  category: string;
  status: string;
};

const statusStyles: Record<string, string> = {
  upcoming: "bg-green-100 text-green-700",
  ongoing: "bg-blue-100 text-blue-700",
  completed: "bg-gray-100 text-gray-700",
};

function EventDetailsHero({ title, category, status }: EventDetailsHeroProps) {
  const statusLabel = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <>
      <div className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-2 text-sm">
            <Link to="/" className="text-gray-500 hover:text-primary">
              Home
            </Link>
            <span className="text-gray-400">/</span>
            <Link to="/events" className="text-gray-500 hover:text-primary">
              Events
            </Link>
            <span className="text-gray-400">/</span>
            <span className="font-medium text-primary">{title}</span>
          </nav>
        </div>
      </div>

      <section className="bg-gradient-to-r from-primary to-secondary py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex flex-wrap gap-3">
            <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-medium text-white">
              {category}
            </span>

            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                statusStyles[status] ?? "bg-gray-100 text-gray-700"
              }`}
            >
              {statusLabel}
            </span>
          </div>

          <h1 className="text-3xl font-bold text-white md:text-4xl">{title}</h1>
        </div>
      </section>
    </>
  );
}

export default EventDetailsHero;
