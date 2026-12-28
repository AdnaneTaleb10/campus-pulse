
import type { ReactNode } from "react";

type StatCardProps = {
    title: string;
    value: number | string;
    description: string;
    icon: ReactNode;
    color: "indigo" | "violet" | "amber" | "emerald";
};

const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    violet: "bg-violet-50 text-violet-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
};

export default function StatCard({
                                     title,
                                     value,
                                     description,
                                     icon,
                                     color,
                                 }: StatCardProps) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {title}
                    </p>
                    <h3 className="mt-3 text-3xl font-bold text-slate-900">
                        {value}
                    </h3>
                </div>

                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colors[color]}`}>
                    {icon}
                </div>
            </div>

            <p className="mt-5 text-xs text-slate-500">
                {description}
            </p>
        </div>
    );
}
