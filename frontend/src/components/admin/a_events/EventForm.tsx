import { useState } from "react";
import { errorMessage } from "../../../api/client";
import FormSelect from "../../shared/FormSelect";
import {
  buttonPrimary,
  buttonSecondary,
  fieldLabel,
  formError,
  input,
} from "../shared/styles";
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

const CLUB_WIDE = "club-wide";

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
      setError("Select a department.");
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

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className={fieldLabel}>
        Event title *
        <input
          required
          maxLength={150}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter event title"
          className={input}
        />
      </label>

      <label className={fieldLabel}>
        Description
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What will happen, and who is it for?"
          className={input}
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={fieldLabel}>Category *</label>
          <FormSelect
            label="Category"
            value={category}
            onChange={(value) => setCategory(value as EventCategory)}
            options={categories.map((item) => ({ label: item, value: item }))}
          />
        </div>

        <div>
          <label className={fieldLabel}>Status *</label>
          <FormSelect
            label="Status"
            value={status}
            onChange={(value) => setStatus(value as EventStatus)}
            options={statuses.map((item) => ({
              label: item.charAt(0).toUpperCase() + item.slice(1),
              value: item,
            }))}
          />
        </div>
      </div>

      <label className={fieldLabel}>
        Event date *
        <input
          required
          type="datetime-local"
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          className={input}
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={fieldLabel}>
          Location *
          <input
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Event location"
            className={input}
          />
        </label>

        <label className={fieldLabel}>
          Places *
          <input
            required
            type="number"
            min="1"
            step="1"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            placeholder="Number of places"
            className={input}
          />
        </label>
      </div>

      <div>
        <label className={fieldLabel}>Department{isClubWide ? "" : " *"}</label>

        <FormSelect
          label="Department"
          required={!isClubWide}
          disabled={!canChooseDepartment}
          value={
            selectedDepartment
              ? String(selectedDepartment)
              : isClubWide
                ? CLUB_WIDE
                : ""
          }
          onChange={(value) =>
            setSelectedDepartment(value === CLUB_WIDE ? "" : Number(value))
          }
          placeholder="Select a department"
          options={[
            ...(isClubWide ? [{ label: "Club-wide", value: CLUB_WIDE }] : []),
            ...departments
              .filter(
                (department) =>
                  canChooseDepartment || department.id === departmentId,
              )
              .map((department) => ({
                label: department.name,
                value: String(department.id),
              })),
          ]}
        />
      </div>

      {error && (
        <p role="alert" className={formError}>
          {error}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={onCancel}
          className={buttonSecondary}
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className={buttonPrimary}
        >
          {initialEvent ? "Save changes" : "Create event"}
        </button>
      </div>
    </form>
  );
}
