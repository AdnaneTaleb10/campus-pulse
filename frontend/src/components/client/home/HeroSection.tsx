import { Link } from "react-router-dom";
import campusHero from "../../../assets/images/campus-hero.png";

function HeroSection() {
  return (
    <section
      className="relative flex min-h-[600px] items-center bg-cover bg-center"
      style={{ backgroundImage: `url(${campusHero})` }}
    >
      <div className="absolute inset-0 bg-dark/70" />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-20 text-center text-white sm:px-6 lg:px-8">
        <h1 className="mb-6 text-4xl font-bold md:text-6xl">
          Discover Campus Life Like Never Before
        </h1>

        <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-200">
          Explore campus events, discover student clubs, and connect with your
          university community.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/events"
            className="rounded-full bg-primary px-8 py-3 font-semibold text-white transition hover:scale-105 hover:shadow-lg"
          >
            Explore Events
          </Link>

          <Link
            to="/clubs"
            className="rounded-full border-2 border-white px-8 py-3 font-semibold text-white transition hover:bg-white hover:text-dark"
          >
            Browse Clubs
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
