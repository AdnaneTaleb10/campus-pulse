
import {
    Eye,
    EyeOff,
    Pencil,
    Trash2,
} from "lucide-react";
import type { ClubEvent } from "../../../data/eventsData";

type Props = {
    events: ClubEvent[];
    onEdit: (event: ClubEvent) => void;
    onDelete: (event: ClubEvent) => void;
    onTogglePublish: (event: ClubEvent) => void;
};

export default function EventsTable({
                                        events,
                                        onEdit,
                                        onDelete,
                                        onTogglePublish,
                                    }: Props) {
    function getDepartmentName(id: number) {
        const names: Record<number, string> = {
            1: "Development",
            2: "Design",
            3: "Media",
            4: "Events",
        };

        return names[id] ?? "Unknown";
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                        <th className="px-6 py-4 font-semibold">Event</th>
                        <th className="px-6 py-4 font-semibold">Department</th>
                        <th className="px-6 py-4 font-semibold">Date</th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                        <th className="px-6 py-4 font-semibold">Publication</th>
                        <th className="px-6 py-4 text-right font-semibold">Actions</th>
                    </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                    {events.map((event) => (
                        <tr key={event.id} className="hover:bg-gray-50/70">
                            <td className="px-6 py-4">
                                <p className="font-semibold text-gray-900">
                                    {event.title}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    {event.category}
                                </p>
                            </td>

                            <td className="px-6 py-4 text-gray-600">
                                {getDepartmentName(event.departmentId)}
                            </td>

                            <td className="px-6 py-4 text-gray-600">
                                {new Date(event.eventDate).toLocaleDateString()}
                            </td>

                            <td className="px-6 py-4">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium capitalize text-indigo-600">
                    {event.status}
                  </span>
                            </td>

                            <td className="px-6 py-4">
                                {event.isPublished ? (
                                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                      Published
                    </span>
                                ) : (
                                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                      Draft
                    </span>
                                )}
                            </td>

                            <td className="px-6 py-4">
                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => onTogglePublish(event)}
                                        title={event.isPublished ? "Unpublish" : "Publish"}
                                        className="rounded-lg p-2 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600"
                                    >
                                        {event.isPublished ? (
                                            <EyeOff size={17} />
                                        ) : (
                                            <Eye size={17} />
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => onEdit(event)}
                                        title="Edit"
                                        className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                                    >
                                        <Pencil size={17} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => onDelete(event)}
                                        title="Delete"
                                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}

                    {events.length === 0 && (
                        <tr>
                            <td
                                colSpan={6}
                                className="px-6 py-12 text-center text-gray-500"
                            >
                                No events found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
