import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import campusHero from "../../../assets/images/campus-hero.png";

function HeroSection() {
  return (
    <section
      className="relative isolate flex min-h-[620px] items-center overflow-hidden bg-dark bg-cover bg-center"
      style={{ backgroundImage: `url(${campusHero})` }}
    >
      <div className="absolute inset-0 -z-10 bg-linear-to-br from-dark/90 via-dark/75 to-primary/55" />
      <div className="absolute -left-28 top-12 -z-10 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
      <div className="absolute -bottom-40 right-0 -z-10 h-96 w-96 rounded-full bg-secondary/30 blur-3xl" />

      <div className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-indigo-100 shadow-sm backdrop-blur-sm">
            <Sparkles size={16} className="text-violet-200" />
            Your campus, connected
          </div>

          <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
            Discover campus life
            <span className="mt-1 block bg-linear-to-r from-indigo-200 to-violet-200 bg-clip-text text-transparent">
              like never before.
            </span>
          </h1>

          <p className="mb-9 max-w-2xl text-lg leading-8 text-slate-200 sm:text-xl">
            Explore events, find student clubs, and meet the people building
            your university community.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-primary to-secondary px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-950/20 transition hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-indigo-300/50"
            >
              <CalendarDays size={18} />
              Explore Events
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/apply"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus:outline-none focus:ring-4 focus:ring-white/30"
            >
              Join Our Club
            </Link>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-linear-to-t from-gray-50 to-transparent" />
    </section>
  );
}

export default HeroSection;
