import hackathon from "../../../assets/images/site/hackathon.webp";
import engineering from "../../../assets/images/site/engineering.webp";
import pair from "../../../assets/images/site/pair-programming.webp";
import talk from "../../../assets/images/site/talk.webp";
import CoverImage from "../CoverImage";

// Formats, not a programme: what is actually planned comes from the events.
const FORMATS = [
  {
    title: "Workshops",
    text: "Short, practical sessions on one tool or technique. You leave with something that runs.",
    image: pair,
    size: "lg:col-span-7",
  },
  {
    title: "Talks and conferences",
    text: "Members, teachers and guests explain a subject, then the room takes over with questions.",
    image: talk,
    size: "lg:col-span-5",
  },
  {
    title: "Projects",
    text: "Small teams turn an idea into a prototype over weeks, with help from other departments.",
    image: engineering,
    size: "lg:col-span-5",
  },
  {
    title: "Competitions and hackathons",
    text: "A deadline, a team and a problem. The quickest way to discover what you can do.",
    image: hackathon,
    size: "lg:col-span-7",
  },
];

export default function ActivitiesSection() {
  return (
    <section className="blueprint bg-dark py-16 text-white sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-bold sm:text-4xl">
          How we work together
        </h2>
        <p className="mt-3 max-w-2xl text-lg leading-8 text-indigo-200">
          Every department chooses its own subjects. These are the formats you
          will meet again and again.
        </p>

        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-12">
          {FORMATS.map(({ title, text, image, size }) => (
            <div key={title} className={size}>
              <div className="relative h-52 overflow-hidden rounded-xl sm:h-64">
                <CoverImage src={image} />
              </div>
              <h3 className="font-display mt-4 text-xl font-bold">{title}</h3>
              <p className="mt-1.5 max-w-md leading-7 text-indigo-200">
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
