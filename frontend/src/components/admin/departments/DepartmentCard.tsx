import { Building2, Eye, Pencil } from "lucide-react";
import type { Department } from "../../../data/departmentsData";

type Props = {
    department: Department;
    canView: boolean;
    canEdit: boolean;
    onView: (department: Department) => void;
    onEdit: (department: Department) => void;
};

export default function DepartmentCard({
                                           department,
                                           canView,
                                           canEdit,
                                           onView,
                                           onEdit,
                                       }: Props) {
    return (
        <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Building2 size={24} />
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                    ID #{department.id}
                </span>
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
                {department.name}
            </h3>

            <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                {department.description || "No description provided."}
            </p>

            <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4">
                {canView && (
                    <button
                        type="button"
                        onClick={() => onView(department)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                    >
                        <Eye size={16} />
                        View
                    </button>
                )}

                {canEdit && (
                    <button
                        type="button"
                        onClick={() => onEdit(department)}
                        className="flex items-center justify-center gap-2 rounded-lg bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                    >
                        <Pencil size={16} />
                        Edit
                    </button>
                )}
            </div>
        </div>
    );
}
