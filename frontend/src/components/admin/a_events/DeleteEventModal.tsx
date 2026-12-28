import { AlertTriangle } from "lucide-react";
import type { ClubEvent } from "../../../data/eventsData";

type Props = {
    event: ClubEvent;
    onConfirm: () => void;
    onCancel: () => void;
};

export default function DeleteEventModal({
                                             event,
                                             onConfirm,
                                             onCancel,
                                         }: Props) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                    <AlertTriangle size={24} />
                </div>

                <h2 className="text-lg font-bold text-gray-900">Delete event?</h2>

                <p className="mt-2 text-sm text-gray-500">
                    Are you sure you want to delete{" "}
                    <strong className="text-gray-800">{event.title}</strong>?
                    This action cannot be undone.
                </p>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}