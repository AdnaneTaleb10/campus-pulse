
import {
    UserRound,
    Users,
    CalendarDays,
    Pencil,
} from "lucide-react";

import type { Member } from "../../../data/ membersData";

type Props = {
    departmentManager: Member | undefined;
    departmentMembers: Member[];
    departmentEventsCount: number;
    upcomingEventsCount: number;
    activeMembersCount: number;
    canChangeManager: boolean;
    onChangeManager: () => void;
};

export default function DepartmentOverview({
                                               departmentManager,
                                               departmentMembers,
                                               departmentEventsCount,
                                               upcomingEventsCount,
                                               activeMembersCount,
                                               canChangeManager,
                                               onChangeManager,
                                           }: Props) {
    return (
        <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-4">

            {/* Manager */}
            <div className="flex items-start gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <UserRound size={20} />
                </div>

                <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Department Manager
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                        {departmentManager?.fullName ?? "Not assigned"}
                    </p>

                    {canChangeManager && (
                        <button
                            onClick={onChangeManager}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                        >
                            <Pencil size={13} />
                            Change manager
                        </button>
                    )}
                </div>
            </div>

            {/* Members */}
            <div className="flex items-start gap-3">
                <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                    <Users size={20} />
                </div>

                <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Department Members
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                        {departmentMembers.length} members
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        {activeMembersCount} active members
                    </p>
                </div>
            </div>

            {/* Department Events */}
            <div className="flex items-start gap-3">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                    <CalendarDays size={20} />
                </div>

                <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Department Events
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                        {departmentEventsCount} events
                    </p>
                </div>
            </div>

            {/* Upcoming Events */}
            <div className="flex items-start gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                    <CalendarDays size={20} />
                </div>

                <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Upcoming Events
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                        {upcomingEventsCount} upcoming
                    </p>
                </div>
            </div>

        </div>
    );
}
