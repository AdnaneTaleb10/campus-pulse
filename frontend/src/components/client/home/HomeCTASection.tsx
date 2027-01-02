import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import discussion from "../../../assets/images/site/discussion.webp";
import CoverImage from "../CoverImage";

function HomeCTASection() {
  return (
    <section className="relative isolate text-white">
      <div className="absolute inset-0 -z-10">
        <CoverImage src={discussion} />
        <div className="absolute inset-0 bg-dark/80" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <h2 className="font-display max-w-2xl text-3xl font-bold text-balance sm:text-5xl">
          Bring a question. We will look for the answer together.
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-8 text-indigo-100">
          Applying takes a few minutes: tell us who you are, which department
          interests you and what you would like to learn.
        </p>
        <Link
          to="/apply"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3.5 font-semibold text-dark transition hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Apply to join <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}

export default HomeCTASection;
