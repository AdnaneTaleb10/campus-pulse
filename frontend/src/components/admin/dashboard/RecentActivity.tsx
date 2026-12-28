
import {
    Users,
    CalendarDays,
    ClipboardList,
    Activity,
} from "lucide-react";

export type ActivityItem = {
    id: string;
    title: string;
    description: string;
    date: string;
    type: "member" | "event" | "application";
};

type Props = {
    activities: ActivityItem[];
};

export default function RecentActivity({ activities }: Props) {
    const icons = {
        member: Users,
        event: CalendarDays,
        application: ClipboardList,
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
                <div className="flex items-center gap-2">
                    <Activity size={20} className="text-indigo-600" />
                    <h3 className="text-lg font-bold text-slate-900">
                        Current Activity
                    </h3>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                    Latest updates from your workspace.
                </p>
            </div>

            {activities.length === 0 ? (
                <div className="rounded-xl bg-slate-50 py-10 text-center">
                    <Activity size={28} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm text-slate-500">
                        No recent activity available.
                    </p>
                </div>
            ) : (
                <div className="space-y-5">
                    {activities.map((activity, index) => {
                        const Icon = icons[activity.type];

                        return (
                            <div key={activity.id} className="flex gap-4">
                                <div className="relative flex flex-col items-center">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                                        <Icon size={18} />
                                    </div>

                                    {index !== activities.length - 1 && (
                                        <div className="mt-2 h-full min-h-5 w-px bg-slate-200" />
                                    )}
                                </div>

                                <div className="min-w-0 flex-1 pb-2">
                                    <p className="font-semibold text-slate-800">
                                        {activity.title}
                                    </p>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {activity.description}
                                    </p>

                                    <p className="mt-2 text-xs text-slate-400">
                                        {new Date(activity.date).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
