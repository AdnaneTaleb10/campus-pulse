import {
  BookOpen,
  Hammer,
  MessagesSquare,
  Presentation,
  Shuffle,
  Sprout,
} from "lucide-react";

const REASONS = [
  {
    icon: Hammer,
    title: "Practical experience",
    text: "Use what you study on real problems, and keep the result to show.",
  },
  {
    icon: Shuffle,
    title: "People from other fields",
    text: "Programmers, electronics students, designers and researchers in one team.",
  },
  {
    icon: Sprout,
    title: "No level required",
    text: "Beginners are welcome. What counts is wanting to learn and turning up.",
  },
  {
    icon: Presentation,
    title: "Confidence in front of others",
    text: "Present a project, lead a session, and get used to explaining your work.",
  },
  {
    icon: BookOpen,
    title: "Time for research",
    text: "Read papers, try methods and discuss results without waiting for a thesis.",
  },
  {
    icon: MessagesSquare,
    title: "Someone to ask",
    text: "When you are stuck, another member has probably been stuck there too.",
  },
];

export default function WhyJoinSection() {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:px-8">
        <div>
          <h2 className="font-display text-3xl font-bold text-dark text-balance sm:text-4xl">
            What you gain as a member
          </h2>
          <p className="mt-4 text-lg leading-8 text-slate-600">
            Skills matter, and so do the people you learn them with.
          </p>
        </div>

        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {REASONS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <Icon size={24} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <h3 className="font-semibold text-dark">{title}</h3>
                <p className="mt-1 leading-7 text-slate-600">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
