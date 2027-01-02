import study from "../../../assets/images/site/study.webp";
import CoverImage from "../CoverImage";

const PRINCIPLES = [
  {
    title: "Learn by doing",
    text: "An idea makes sense once you have tried it. We write the code, wire the circuit and run the experiment.",
  },
  {
    title: "Share what you know",
    text: "Whoever learned something last month can explain it this month. Teaching is part of being a member.",
  },
  {
    title: "Ask, measure, question",
    text: "We treat projects the way science does: form a hypothesis, test it and be honest about the result.",
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="scroll-mt-16 bg-white py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div className="relative min-h-72 overflow-hidden rounded-xl sm:min-h-96">
          <CoverImage
            src={study}
            alt="Three students working around a laptop in a library"
          />
        </div>

        <div className="self-center">
          <h2 className="font-display text-3xl font-bold text-dark text-balance sm:text-4xl">
            A place to go further than the lecture
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            Our mission is to give every student, whatever their year or field,
            a place to practise science and technology with others. You bring
            your curiosity; the club brings people, projects and a reason to
            finish them.
          </p>

          <dl className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {PRINCIPLES.map(({ title, text }) => (
              <div
                key={title}
                className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6"
              >
                <dt className="font-semibold text-dark">{title}</dt>
                <dd className="leading-7 text-slate-600">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
