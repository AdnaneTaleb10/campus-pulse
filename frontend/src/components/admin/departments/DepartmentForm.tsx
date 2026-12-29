
import { useState } from "react";
import { X } from "lucide-react";

import {
    type Department,
} from "../../../data/departmentsData";
import type { Member } from "../../../data/ membersData";

type Props = {
    department: Department | null;
    members: Member[];
    managerMemberId: number | null;
    onSave: (
        name: string,
        description: string,
        managerMemberId: number | null
    ) => void;
    onClose: () => void;
};

export default function DepartmentForm({
                                           department,
    managerMemberId: currentManagerMemberId,
    members,
                                           onSave,
                                           onClose,
                                       }: Props) {
    const [name, setName] = useState(department?.name ?? "");
    const [description, setDescription] = useState(department?.description ?? "");
    const [managerId, setManagerId] = useState(currentManagerMemberId == null ? "" : String(currentManagerMemberId));
    const [error, setError] = useState("");

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const cleanName = name.trim();

        if (!cleanName) {
            setError("Department name is required.");
            return;
        }

        if (currentManagerMemberId != null && !managerId) {
            setError("Please select a department manager.");
            return;
        }

        onSave(cleanName, description.trim(), managerId ? Number(managerId) : null);
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 p-6">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            {department ? "Edit Department" : "Create Department"}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Enter the department information below.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Department Name *
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(event) => {
                                setName(event.target.value);
                                setError("");
                            }}
                            placeholder="e.g. Development"
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Description
                        </label>
                        <textarea
                            value={description}
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                            placeholder="Describe the department..."
                            rows={4}
                            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Department Manager (optional)
                        </label>
                        <select
                            value={managerId}
                            onChange={(event) => {
                                setManagerId(event.target.value);
                                setError("");
                            }}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                            required={currentManagerMemberId != null}
                        >
                            <option value="">Select a manager</option>

                            {members.filter((member) => department ? member.departmentId === department.id : member.departmentId === null).map((manager) => (
                                <option
                                    key={manager.id}
                                    value={manager.id}
                                >
                                    {manager.fullName}
                                </option>
                            ))}
                        </select>
                    </div>

                    {error && (
                        <p className="text-sm text-red-600">{error}</p>
                    )}

                    <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                        >
                            {department ? "Save Changes" : "Create Department"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
