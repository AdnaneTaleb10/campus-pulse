
import { Edit, Power, Users } from "lucide-react";
import type { Member } from "../../../data/ membersData.ts";
import type { Department } from "../../../data/departmentsData";

type MembersTableProps = {
    members: Member[];
    departments: Department[];
    canEdit: boolean;
    canChangeStatus: boolean;
    onEdit: (member: Member) => void;
    onToggleStatus: (id: number) => void;
};

export default function MembersTable({
                                         members,
                                         departments,
                                         canEdit,
                                         canChangeStatus,
                                         onEdit,
                                         onToggleStatus,
                                     }: MembersTableProps) {
    const getDepartmentName = (departmentId: number | null) =>
        departmentId === null ? "Not assigned" :
        departments.find((department) => department.id === departmentId)?.name ??
        "Unknown";

    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <div>
                    <h3 className="font-semibold text-gray-800">Members List</h3>
                    <p className="text-sm text-gray-500 mt-1">
                        Manage club members and their information.
                    </p>
                </div>

                <span className="text-sm text-gray-500">
          {members.length} members
        </span>
            </div>

            {members.length === 0 ? (
                <div className="py-16 text-center">
                    <Users size={40} className="mx-auto text-gray-300 mb-3" />
                    <p className="font-medium text-gray-600">No members found</p>
                    <p className="text-sm text-gray-400 mt-1">
                        Try changing your search or filters.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                        <tr>
                            <th className="px-5 py-4 font-semibold">Member</th>
                            <th className="px-5 py-4 font-semibold">Contact</th>
                            <th className="px-5 py-4 font-semibold">Department</th>
                            <th className="px-5 py-4 font-semibold">Joined Date</th>
                            <th className="px-5 py-4 font-semibold">Status</th>
                            {(canEdit || canChangeStatus) && (
                                <th className="px-5 py-4 font-semibold text-right">
                                    Actions
                                </th>
                            )}
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                        {members.map((member) => (
                            <tr key={member.id} className="hover:bg-gray-50">
                                <td className="px-5 py-4">
                                    <p className="font-medium text-gray-800">
                                        {member.fullName}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        ID: #{member.id}
                                    </p>
                                </td>

                                <td className="px-5 py-4">
                                    <p className="text-sm text-gray-700">{member.email}</p>
                                    <p className="text-xs text-gray-400">{member.phone}</p>
                                </td>

                                <td className="px-5 py-4 text-sm text-gray-600">
                                    {getDepartmentName(member.departmentId)}
                                </td>

                                <td className="px-5 py-4 text-sm text-gray-600">
                                    {member.joinedAt}
                                </td>

                                <td className="px-5 py-4">
                    <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                            member.status === "active"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                        }`}
                    >
                      {member.status}
                    </span>
                                </td>

                                {(canEdit || canChangeStatus) && (
                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            {canEdit && (
                                                <button
                                                    onClick={() => onEdit(member)}
                                                    title="Edit member"
                                                    className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50"
                                                >
                                                    <Edit size={17} />
                                                </button>
                                            )}

                                            {canChangeStatus && (
                                                <button
                                                    onClick={() => onToggleStatus(member.id)}
                                                    title={
                                                        member.status === "active"
                                                            ? "Deactivate member"
                                                            : "Reactivate member"
                                                    }
                                                    className={`p-2 rounded-lg ${
                                                        member.status === "active"
                                                            ? "text-red-600 hover:bg-red-50"
                                                            : "text-green-600 hover:bg-green-50"
                                                    }`}
                                                >
                                                    <Power size={17} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
