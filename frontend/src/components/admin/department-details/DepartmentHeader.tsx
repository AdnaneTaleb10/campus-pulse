
import { ArrowLeft, Building2 } from "lucide-react";
import type { ReactNode } from "react";
import type { Department } from "../../../data/departmentsData";

type Props = {
    department: Department;
    onBack: () => void;
    children: ReactNode;
};

export default function DepartmentHeader({
                                             department,
                                             onBack,
                                             children,
                                         }: Props) {
    return (
        <>
            {/* Back button */}
            <section>
                <button
                    onClick={onBack}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
                >
                    <ArrowLeft size={17} />
                    Back to Departments
                </button>
            </section>

            {/* Department profile */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                {/* Department header */}
                <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:p-8">
                    <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                            <Building2 size={29} />
                        </div>

                        <div>
                            <p className="text-sm font-medium text-indigo-100">
                                Department profile
                            </p>

                            <h2 className="mt-1 text-2xl font-bold">
                                {department.name}
                            </h2>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100">
                                {department.description ||
                                    "No description has been provided for this department."}
                            </p>
                        </div>
                    </div>
                </div>

                {children}

            </section>
        </>
    );
}
