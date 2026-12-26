import { Link } from "react-router-dom";

function HomeCTASection() {
  return (
    <section className="bg-linear-to-r from-primary to-secondary py-20 text-center text-white">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="mb-6 text-3xl font-bold md:text-4xl">
          Ready to Get Involved?
        </h2>

        <p className="mb-8 text-lg text-white/90">
          Be part of our community, develop your skills, and create something
          meaningful with us.
        </p>

        <Link
          to="/apply"
          className="rounded-full border-2 border-white px-8 py-3 font-semibold text-white transition hover:bg-white hover:text-dark"
        >
          Join Our Club
        </Link>
      </div>
    </section>
  );
}

export default HomeCTASection;
