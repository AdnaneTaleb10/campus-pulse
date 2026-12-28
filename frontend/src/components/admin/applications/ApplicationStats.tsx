
import {
    ClipboardList,
    Clock,
    CheckCircle,
    XCircle,
} from "lucide-react";
import type {
    MembershipApplication,
} from "../../../data/applicationsData";

type Props = {
    applications: MembershipApplication[];
};

export default function ApplicationStats({ applications }: Props) {
    const stats = [
        {
            label: "Total Applications",
            value: applications.length,
            icon: ClipboardList,
            color: "text-indigo-600",
            bg: "bg-indigo-50",
        },
        {
            label: "Pending",
            value: applications.filter((a) => a.status === "pending").length,
            icon: Clock,
            color: "text-amber-600",
            bg: "bg-amber-50",
        },
        {
            label: "Accepted",
            value: applications.filter((a) => a.status === "accepted").length,
            icon: CheckCircle,
            color: "text-green-600",
            bg: "bg-green-50",
        },
        {
            label: "Rejected",
            value: applications.filter((a) => a.status === "rejected").length,
            icon: XCircle,
            color: "text-red-600",
            bg: "bg-red-50",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                    <div
                        key={stat.label}
                        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">{stat.label}</p>
                                <p className="mt-2 text-3xl font-bold text-gray-900">
                                    {stat.value}
                                </p>
                            </div>

                            <div className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                                <Icon size={23} />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
