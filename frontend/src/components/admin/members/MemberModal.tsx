
import { X, UserPlus, UserRoundPen } from "lucide-react";
import type { Member } from "../../../data/ membersData.ts";
import type { Department } from "../../../data/departmentsData";
import MemberForm from "./MemberForm";

type MemberModalProps = {
    member: Member | null;
    departments: Department[];
    fixedDepartmentId: number | null;
    onSubmit: (data: Omit<Member, "id">) => void;
    onClose: () => void;
};

export default function MemberModal({
                                        member,
                                        departments,
                                        fixedDepartmentId,
                                        onSubmit,
                                        onClose,
                                    }: MemberModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl">
                <div className="flex items-center justify-between p-5 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                            {member ? <UserRoundPen size={20} /> : <UserPlus size={20} />}
                        </div>

                        <div>
                            <h2 className="font-semibold text-gray-800">
                                {member ? "Edit Member" : "Add New Member"}
                            </h2>
                            <p className="text-xs text-gray-500">
                                Enter the member information below.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-lg text-gray-400 hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-5">
                    <MemberForm
                        key={member?.id ?? "new-member"}
                        member={member}
                        departments={departments}
                        fixedDepartmentId={fixedDepartmentId}
                        onSubmit={onSubmit}
                        onCancel={onClose}
                    />
                </div>
            </div>
        </div>
    );
}
