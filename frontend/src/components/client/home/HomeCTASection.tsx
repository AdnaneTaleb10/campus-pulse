import { ArrowRight, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";

function HomeCTASection() {
  return (
    <section className="bg-gray-50 px-4 pb-20 sm:px-6 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-linear-to-br from-primary via-indigo-600 to-secondary px-6 py-16 text-center shadow-xl shadow-indigo-950/10 sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/15 bg-white/5" />
        <div className="pointer-events-none absolute -bottom-40 -left-16 h-80 w-80 rounded-full border border-white/15 bg-white/5" />
        <div className="relative mx-auto max-w-3xl">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white">
            <UsersRound size={23} />
          </div>
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-indigo-100">
            Be part of it
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to get involved?
          </h2>
          <p className="mx-auto mb-8 mt-4 max-w-2xl leading-7 text-indigo-100">
            Meet your campus community, develop your skills, and create
            something meaningful together.
          </p>
          <Link
            to="/apply"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-primary shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-white/40"
          >
            Join Our Club <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HomeCTASection;
