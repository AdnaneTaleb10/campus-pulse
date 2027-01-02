import { useState } from "react";
import pair from "../../assets/images/site/pair-programming.webp";
import meeting from "../../assets/images/site/meeting.webp";
import ApplicationForm from "../../components/client/apply/ApplicationForm";
import ApplicationSuccess from "../../components/client/apply/ApplicationSuccess";
import CoverImage from "../../components/client/CoverImage";
import PageHero from "../../components/client/PageHero";
import { useApi } from "../../api/client";
import type { Department } from "../../types/api";
import LoadState from "../../components/shared/LoadState";

const STEPS = [
  "You fill in this form and choose the department closest to your interests.",
  "The club's HR team reads your answers. There is no exam and no minimum level.",
  "If you are accepted, you become a member of a department and take part in its work.",
];

export default function Apply() {
  const {
    data: departments,
    error,
    reload,
  } = useApi<Department[]>("/departments");
  const [submitted, setSubmitted] = useState(false);
  return (
    <>
      <title>Join the club | CampusPulse</title>
      <PageHero image={pair} title="Join the club">
        <p className="mt-4 max-w-2xl text-lg leading-8 text-indigo-100">
          Open to students of every year and field who want to learn science and
          technology with others.
        </p>
      </PageHero>

      <section className="bg-indigo-50/60 py-10 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-12 lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-dark">
              What happens next
            </h2>
            <ol className="mt-5 space-y-5">
              {STEPS.map((step, index) => (
                <li key={step} className="flex gap-4 leading-7 text-slate-700">
                  <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-dark text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="relative mt-8 hidden h-64 overflow-hidden rounded-xl lg:block">
              <CoverImage src={meeting} />
            </div>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm sm:p-8">
            {submitted ? (
              <ApplicationSuccess />
            ) : !departments ? (
              <LoadState error={error} onRetry={reload} />
            ) : departments.length === 0 ? (
              <p className="py-10 text-center text-slate-600">
                Applications are closed: no department is open at the moment.
              </p>
            ) : (
              <ApplicationForm
                departments={departments}
                onSuccess={() => setSubmitted(true)}
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
