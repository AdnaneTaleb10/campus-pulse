
import {
    Users,
    CalendarDays,
    ClipboardList,
    Building2,
} from "lucide-react";

type Props = {
    role: string;
    members: number;
    events: number;
    applications: number;
    departments: number;
};

export default function DashboardSummary({
                                             role,
                                             members,
                                             events,
                                             applications,
                                             departments,
                                         }: Props) {
    const isManager = role === "Department Manager";

    const items = [
        {
            icon: Users,
            label: "members",
            value: members,
        },
        {
            icon: CalendarDays,
            label: "Events",
            value: events,
        },
        ...(!isManager
            ? [
                {
                    icon: ClipboardList,
                    label: "Pending applications",
                    value: applications,
                },
                {
                    icon: Building2,
                    label: "Departments",
                    value: departments,
                },
            ]
            : []),
    ];

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900">
                    Workspace Summary
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                    {isManager
                        ? "An overview of your department."
                        : "An overview of your club's current situation."}
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                {items.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="flex items-center gap-4 rounded-xl bg-slate-50 p-4"
                        >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                                <Icon size={21} />
                            </div>

                            <div>
                                <p className="text-sm text-slate-500">
                                    {item.label}
                                </p>
                                <p className="text-xl font-bold text-slate-900">
                                    {item.value}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
