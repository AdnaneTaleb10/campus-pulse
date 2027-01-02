import { useState } from "react";
import ApplicationForm from "../../components/client/apply/ApplicationForm";
import ApplicationSuccess from "../../components/client/apply/ApplicationSuccess";
import {
  initialDepartments,
  type Department,
} from "../../data/departmentsData";
import { useLocalData } from "../../data/localStore";

export default function Apply() {
  const [departments] = useLocalData<Department[]>(
    "departments",
    initialDepartments,
  );
  const [submitted, setSubmitted] = useState(false);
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
