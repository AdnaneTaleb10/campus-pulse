import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import team from "../../../assets/images/site/team.webp";
import CoverImage from "../CoverImage";

function HeroSection() {
  return (
    <section className="relative isolate bg-dark text-white">
      <div className="absolute inset-0 -z-10">
        <CoverImage src={team} eager className="object-[60%_center]" />
        <div className="absolute inset-0 bg-linear-to-t from-dark via-dark/75 to-dark/40 lg:bg-linear-to-r lg:from-dark lg:via-dark/80 lg:to-dark/10" />
      </div>

      <div className="mx-auto flex min-h-[34rem] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:min-h-[38rem] lg:px-8">
        <h1 className="font-display max-w-2xl text-4xl font-bold leading-[1.08] text-balance sm:text-5xl lg:text-6xl">
          Curious about how things work? Build them with us.
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-8 text-indigo-100">
          CampusPulse is the university's scientific club. We explore
          programming, engineering and research together, through workshops,
          projects and events run by students.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            to="/apply"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3.5 font-semibold text-dark transition hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Join the club <ArrowRight size={18} />
          </Link>
          <Link
            to="/events"
            className="inline-flex items-center rounded-lg border border-white/40 bg-dark/30 px-6 py-3.5 font-semibold transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            See our events
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
