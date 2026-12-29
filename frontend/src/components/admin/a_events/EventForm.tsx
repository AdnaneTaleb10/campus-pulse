
import { useState } from "react";
import {
    initialDepartments,
} from "../../../data/departmentsData";
import { useLocalData } from "../../../data/localStore";
import type {
    ClubEvent,
    EventCategory,
    EventStatus,
} from "../../../data/eventsData";

export type EventFormData = Omit<
    ClubEvent,
    "id" | "createdAt" | "createdBy"
>;

type Props = {
    initialEvent?: ClubEvent | null;
    departmentId: number | null;
    canChooseDepartment: boolean;
    onSubmit: (data: EventFormData) => void;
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
                                      departmentId,
                                      canChooseDepartment,
                                      onSubmit,
                                      onCancel,
                                  }: Props) {
    const [departments] = useLocalData("departments", initialDepartments);
    const [title, setTitle] = useState(initialEvent?.title ?? "");
    const [description, setDescription] = useState(
        initialEvent?.description ?? ""
    );
    const [category, setCategory] = useState<EventCategory>(
        initialEvent?.category ?? "Frontend"
    );
    const [eventDate, setEventDate] = useState(
        initialEvent?.eventDate ?? ""
    );
    const [location, setLocation] = useState(
        initialEvent?.location ?? ""
    );
    const [capacity, setCapacity] = useState(
        initialEvent?.capacity?.toString() ?? ""
    );
    const [status, setStatus] = useState<EventStatus>(
        initialEvent?.status ?? "upcoming"
    );
    const [selectedDepartment, setSelectedDepartment] = useState(
        initialEvent?.departmentId ?? departmentId ?? ""
    );

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const finalDepartmentId = canChooseDepartment
            ? Number(selectedDepartment)
            : departmentId;

        if (!finalDepartmentId) {
            return;
        }

        onSubmit({
            title: title.trim(),
            description: description.trim(),
            category,
            eventDate,
            location: location.trim(),
            capacity: capacity ? Number(capacity) : null,
            status,
            departmentId: finalDepartmentId,
        });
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
                        onChange={(e) =>
                            setCategory(e.target.value as EventCategory)
                        }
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
                        onChange={(e) =>
                            setStatus(e.target.value as EventStatus)
                        }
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
                    <label className={labelClass}>Capacity</label>
                    <input
                        type="number"
                        min="1"
                        step="1"
                        value={capacity}
                        onChange={(e) => setCapacity(e.target.value)}
                        placeholder="Optional"
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Department *</label>

                <select
                    required
                    disabled={!canChooseDepartment}
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(Number(e.target.value))}
                    className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100`}
                >
                    <option value="">Select a department</option>

                    {departments
                        .filter((department) =>
                            canChooseDepartment
                                ? true
                                : department.id === departmentId
                        )
                        .map((department) => (
                            <option key={department.id} value={department.id}>
                                {department.name}
                            </option>
                        ))}
                </select>
            </div>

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
                    className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                    {initialEvent ? "Save changes" : "Create event"}
                </button>
            </div>
        </form>
    );
}
