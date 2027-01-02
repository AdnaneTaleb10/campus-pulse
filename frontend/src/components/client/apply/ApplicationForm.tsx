import { useState, type FormEvent } from "react";
import { api } from "../../../api/client";
import FormSelect from "../../shared/FormSelect";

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
  const [departmentId, setDepartmentId] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    setSubmitting(true);
    setError("");

    try {
      await api("/applications", {
        method: "POST",
        body: {
          full_name: String(formData.get("full_name")).trim(),
          email: String(formData.get("email")).trim().toLowerCase(),
          phone: String(formData.get("phone") || "").trim() || null,
          department_id: Number(formData.get("department_id")),
          answers: {
            motivation: formData.get("motivation"),
            skills: formData.get("skills"),
          },
        },
      });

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
        <FormSelect
          id="department_id"
          name="department_id"
          label="Preferred Department"
          required
          value={departmentId}
          onChange={setDepartmentId}
          placeholder="Select a department"
          className="mt-0 border-gray-300 text-base text-slate-900 focus-visible:ring-2 focus-visible:ring-primary/20"
          options={departments.map((department) => ({
            label: department.name,
            value: String(department.id),
          }))}
        />
      </div>

      <div>
        <label
          htmlFor="motivation"
          className="mb-2 block font-medium text-gray-700"
        >
          What would you like to learn or build with us?
        </label>
        <textarea
          id="motivation"
          name="motivation"
          required
          rows={4}
          className={inputStyles}
          placeholder="A subject, a project, a question you keep coming back to"
        />
      </div>

      <div>
        <label
          htmlFor="skills"
          className="mb-2 block font-medium text-gray-700"
        >
          What do you already know or enjoy?
        </label>
        <textarea
          id="skills"
          name="skills"
          required
          rows={4}
          className={inputStyles}
          placeholder="Courses, tools, hobbies. Starting from zero is fine too."
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Sending..." : "Send application"}
      </button>
    </form>
  );
}

export default ApplicationForm;
