import { Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { Department } from "../../../types/api";
import CoverImage from "../../client/CoverImage";
import { departmentCover } from "../../client/covers";
import { card, iconButton, iconButtonDanger, textLink } from "../shared/styles";

type Props = {
  department: Department;
  canEdit: boolean;
  onEdit: (department: Department) => void;
  onDelete: (department: Department) => void;
};

/** The public department card, with its manager and actions below the image. */
export default function DepartmentCard({
  department,
  canEdit,
  onEdit,
  onDelete,
}: Props) {
  const { id, name, description, manager_name } = department;

  return (
    <li className={`flex flex-col overflow-hidden ${card}`}>
      <div className="relative isolate flex min-h-48 flex-1 flex-col justify-end p-5 text-white">
        <div className="absolute inset-0 -z-10">
          <CoverImage src={departmentCover(name, description)} />
          <div className="absolute inset-0 bg-linear-to-t from-dark via-dark/80 to-dark/20" />
        </div>
        <h2 className="font-display text-xl font-bold">{name}</h2>
        <p className="mt-1.5 line-clamp-3 text-sm leading-6 text-indigo-100">
          {description || "No description provided."}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 py-3 pl-5 pr-3">
        <p className="min-w-0 text-sm text-slate-600">
          Manager:{" "}
          <span className="font-medium text-dark">
            {manager_name ?? "not assigned"}
          </span>
        </p>

        <div className="flex shrink-0 items-center">
          <Link
            to={`/admin/departments/${id}`}
            aria-label={`View ${name}`}
            className={`px-2 py-2 text-sm ${textLink}`}
          >
            View
          </Link>

          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => onEdit(department)}
                title="Edit department"
                aria-label={`Edit ${name}`}
                className={iconButton}
              >
                <Pencil size={17} />
              </button>
              <button
                type="button"
                onClick={() => onDelete(department)}
                title="Delete department"
                aria-label={`Delete ${name}`}
                className={iconButtonDanger}
              >
                <Trash2 size={17} />
              </button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}
