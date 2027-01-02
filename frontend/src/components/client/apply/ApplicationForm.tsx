import { useState, type FormEvent } from "react";
import {
  initialApplications,
  type MembershipApplication,
} from "../../../data/applicationsData";
import { initialNotifications } from "../../../data/notificationsData";
import { useLocalData } from "../../../data/localStore";
import type { Notification } from "../../../types/notification";

type Department = {
  id: number;
  name: string;
};

type ApplicationFormProps = {
  departments: Department[];
  onSuccess: () => void;
};

function ApplicationForm({ departments, onSuccess }: ApplicationFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [applications, setApplications] = useLocalData<MembershipApplication[]>(
    "applications",
    initialApplications,
  );

  const [, setNotifications] = useLocalData<Notification[]>(
    "notifications",
    initialNotifications,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    setSubmitting(true);
    setError("");

    try {
      const email = String(formData.get("email")).trim().toLowerCase();

      if (
        applications.some(
          (application) =>
            application.email.toLowerCase() === email &&
            application.status === "pending",
        )
      ) {
        throw new Error("An application with this email is already pending.");
      }

      const nextId = Math.max(0, ...applications.map((item) => item.id)) + 1;
      const departmentId = Number(formData.get("department_id"));
      const fullName = String(formData.get("full_name")).trim();

      setApplications((current) => [
        {
          id: nextId,
          fullName,
          email,
          phone: String(formData.get("phone") || "").trim() || null,
          departmentId,
          answers: JSON.stringify({
            motivation: formData.get("motivation"),
            skills: formData.get("skills"),
          }),
          status: "pending",
          reviewedBy: null,
          submittedAt: new Date().toISOString(),
          reviewedAt: null,
        },
        ...current,
      ]);

      setNotifications((current) => [
        {
          id: Math.max(0, ...current.map((item) => item.id)) + 1,
          title: "New membership application",
          message: `${fullName} submitted an application.`,
          type: "application",
          createdAt: new Date().toISOString(),
          read: false,
          departmentId,
        },
        ...current,
      ]);

      onSuccess();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyles =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label
          htmlFor="full_name"
          className="mb-2 block font-medium text-gray-700"
        >
          Full Name
        </label>
        <input
          id="full_name"
          name="full_name"
          type="text"
          required
          maxLength={100}
          className={inputStyles}
          placeholder="Enter your full name"
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block font-medium text-gray-700">
          Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={255}
          className={inputStyles}
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="phone" className="mb-2 block font-medium text-gray-700">
          Phone Number <span className="text-gray-400">(Optional)</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          className={inputStyles}
          placeholder="Enter your phone number"
        />
      </div>

      <div>
        <label
          htmlFor="department_id"
          className="mb-2 block font-medium text-gray-700"
        >
          Preferred Department
        </label>
        <select
          id="department_id"
          name="department_id"
          required
          defaultValue=""
          className={inputStyles}
        >
          <option value="" disabled>
            Select a department
          </option>
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="motivation"
          className="mb-2 block font-medium text-gray-700"
        >
          Why do you want to join our club?
        </label>
        <textarea
          id="motivation"
          name="motivation"
          required
          rows={4}
          className={inputStyles}
          placeholder="Tell us about your motivation..."
        />
      </div>

      <div>
        <label
          htmlFor="skills"
          className="mb-2 block font-medium text-gray-700"
        >
          What are your skills or interests?
        </label>
        <textarea
          id="skills"
          name="skills"
          required
          rows={4}
          className={inputStyles}
          placeholder="Tell us about your skills and interests..."
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit Application"}
      </button>
    </form>
  );
}

export default ApplicationForm;
