
import { X, CalendarDays } from "lucide-react";
import EventForm, { type EventFormData } from "./EventForm";
import type { ClubEvent } from "../../../data/eventsData";

type Props = {
    event: ClubEvent | null;
    departmentId: number | null;
    canChooseDepartment: boolean;
    onClose: () => void;
    onSave: (data: EventFormData) => void;
};

export default function EventModal({
                                       event,
                                       departmentId,
                                       canChooseDepartment,
                                       onClose,
                                       onSave,
                                   }: Props) {
    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <CalendarDays size={22} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                {event ? "Edit Event" : "Create New Event"}
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                {event
                                    ? "Update the event information."
                                    : "Complete the form to create a new event."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={21} />
                    </button>
                </div>

                {/* Scrollable Form */}
                <div className="overflow-y-auto px-5 py-6 sm:px-7">
                    <EventForm
                        initialEvent={event}
                        departmentId={departmentId}
                        canChooseDepartment={canChooseDepartment}
                        onSubmit={onSave}
                        onCancel={onClose}
                    />
                </div>
            </div>
        </div>
    );
}
