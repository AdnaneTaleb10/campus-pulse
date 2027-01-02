import { useState } from "react";
import { errorMessage } from "../../../api/client";
import type {
  ClubEvent,
  Department,
  EventCategory,
  EventInput,
  EventStatus,
} from "../../../types/api";

type Props = {
  initialEvent?: ClubEvent | null;
  departments: Department[];
  departmentId: number | null;
  canChooseDepartment: boolean;
  onSubmit: (data: EventInput) => Promise<void>;
  onCancel: () => void;
};

const categories: EventCategory[] = [
  "Frontend",
  "Backend",
  "UI/UX",
  "Design",
  "Photography",
  "Mobile Development",
  "Cybersecurity",
];

const statuses: EventStatus[] = [
  "upcoming",
  "ongoing",
  "completed",
  "cancelled",
];

export default function EventForm({
  initialEvent,
  departments,
  departmentId,
  canChooseDepartment,
  onSubmit,
  onCancel,
}: Props) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  // Events may be club-wide; editing one shouldn't force a department on it.
  const isClubWide = initialEvent?.department_id === null;
  const [title, setTitle] = useState(initialEvent?.title ?? "");
  const [description, setDescription] = useState(
    initialEvent?.description ?? "",
  );
  const [category, setCategory] = useState<EventCategory>(
    initialEvent?.category ?? "Frontend",
  );
  // The input needs a time, which date-only events don't have.
  const [eventDate, setEventDate] = useState(() => {
    const date = initialEvent?.event_date ?? "";

    return date.length === 10 ? `${date}T00:00` : date.slice(0, 16);
  });
  const [location, setLocation] = useState(initialEvent?.location ?? "");
  const [capacity, setCapacity] = useState(
    initialEvent?.capacity?.toString() ?? "",
  );
  const [status, setStatus] = useState<EventStatus>(
    initialEvent?.status ?? "upcoming",
  );
  const [selectedDepartment, setSelectedDepartment] = useState<number | "">(
    initialEvent?.department_id ?? departmentId ?? "",
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const finalDepartmentId = canChooseDepartment
      ? Number(selectedDepartment) || null
      : departmentId;

    if (!finalDepartmentId && !isClubWide) {
      return;
    }

    if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        event_date: eventDate,
        location: location.trim(),
        capacity: Number(capacity),
        status,
        department_id: finalDepartmentId,
      });
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const labelClass = "text-sm font-medium text-gray-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className={labelClass}>Event title *</label>
        <input
          required
          maxLength={150}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter event title"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the event..."
          className={inputClass}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Category *</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory)}
            className={inputClass}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Status *</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as EventStatus)}
            className={inputClass}
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Event date *</label>
        <input
          required
          type="datetime-local"
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Location *</label>
          <input
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Event location"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Capacity *</label>
          <input
            required
            type="number"
            min="1"
            step="1"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            placeholder="Number of places"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Department{isClubWide ? "" : " *"}</label>

        <select
          required={!isClubWide}
          disabled={!canChooseDepartment}
          value={selectedDepartment}
          onChange={(e) =>
            setSelectedDepartment(e.target.value ? Number(e.target.value) : "")
          }
          className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100`}
        >
          <option value="">
            {isClubWide ? "Club-wide" : "Select a department"}
          </option>

          {departments
            .filter((department) =>
              canChooseDepartment ? true : department.id === departmentId,
            )
            .map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          {initialEvent ? "Save changes" : "Create event"}
        </button>
      </div>
    </form>
  );
}
