import { useEffect, useState } from "react";

import ApplicationForm from "../../components/client/apply/ApplicationForm";
import ApplicationSuccess from "../../components/client/apply/ApplicationSuccess";

type Department = {
  id: number;
  name: string;
  description: string | null;
};

function Apply() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchDepartments() {
      try {
        const response = await fetch("/api/departments", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load departments.");
        }

        const data: Department[] = await response.json();
        setDepartments(data);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setError(
          error instanceof Error ? error.message : "Something went wrong.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDepartments();

    return () => controller.abort();
  }, []);

  return (
    <section className="bg-gray-50 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <h1 className="mb-4 text-3xl font-bold text-dark md:text-4xl">
            Join Our Club
          </h1>

          <p className="text-gray-600">
            Become part of our community. Tell us a little about yourself and
            the department you'd like to join.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-lg md:p-10">
          {submitted ? (
            <ApplicationSuccess />
          ) : loading ? (
            <p className="py-10 text-center text-gray-500">
              Loading departments...
            </p>
          ) : error ? (
            <p className="py-10 text-center text-red-600">{error}</p>
          ) : departments.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              No departments are currently available.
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
  );
}

export default Apply;
