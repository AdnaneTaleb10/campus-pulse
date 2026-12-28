
import { useMemo, useState } from "react";
import { ClipboardList, ShieldAlert } from "lucide-react";
import { useOutletContext } from "react-router-dom";

import type { AdminUser } from "../../layouts/admin/AdminLayout";

import ApplicationStats from "../../components/admin/applications/ApplicationStats";
import ApplicationFilters, {
    type ApplicationFilter,
} from "../../components/admin/applications/ApplicationFilters";
import ApplicationsTable from "../../components/admin/applications/ApplicationsTable";
import ApplicationDetailsModal from "../../components/admin/applications/ApplicationDetailsModal";

import {
    initialApplications,
    type MembershipApplication,
} from "../../data/applicationsData";

// Simulation of the members created after acceptance.
// In the real application, the backend must insert into the members table.
type CreatedMember = {
    full_name: string;
    email: string;
    phone: string | null;
    department_id: number;
    status: "active";
    joined_at: string;
};

export default function Applications() {
    const user = useOutletContext<AdminUser>();

    const [applications, setApplications] =
        useState<MembershipApplication[]>(initialApplications);

    const [createdMembers, setCreatedMembers] =
        useState<CreatedMember[]>([]);

    const [search, setSearch] = useState("");
    const [filter, setFilter] =
        useState<ApplicationFilter>("all");

    const [selectedApplication, setSelectedApplication] =
        useState<MembershipApplication | null>(null);

    // Only HR can review membership applications.
    const isHR = user.role === "HR";

    const filteredApplications = useMemo(() => {
        return applications.filter((application) => {
            const matchesSearch =
                `${application.fullName} ${application.email}`
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesFilter =
                filter === "all" ||
                application.status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [applications, search, filter]);

    function updateApplication(
        id: number,
        status: "accepted" | "rejected",
        departmentId: number | null
    ) {
        const application = applications.find((item) => item.id === id);

        if (!application || application.status !== "pending") {
            return;
        }

        if (status === "accepted") {
            if (!departmentId) return;

            // Avoid creating a duplicate member.
            const alreadyMember =
                createdMembers.some(
                    (member) =>
                        member.email.toLowerCase() ===
                        application.email.toLowerCase()
                );

            if (alreadyMember) {
                window.alert("This applicant already exists as a member.");
                return;
            }

            // Simulate insertion into the members table.
            const newMember: CreatedMember = {
                full_name: application.fullName,
                email: application.email,
                phone: application.phone,
                department_id: departmentId,
                status: "active",
                joined_at: new Date().toISOString(),
            };

            setCreatedMembers((previous) => [
                ...previous,
                newMember,
            ]);
        }

        // Keep the application record and update its decision.
        setApplications((previous) =>
            previous.map((item) =>
                item.id === id
                    ? {
                        ...item,
                        status,
                        departmentId:
                            status === "accepted" ? departmentId : null,
                        reviewedBy: user.id,
                        reviewedAt: new Date().toISOString(),
                    }
                    : item
            )
        );

        setSelectedApplication(null);
    }

    function handleAccept(departmentId: number) {
        if (!selectedApplication) return;

        updateApplication(
            selectedApplication.id,
            "accepted",
            departmentId
        );
    }

    function handleReject() {
        if (!selectedApplication) return;

        const confirmed = window.confirm(
            `Are you sure you want to reject the application from ${selectedApplication.fullName}?`
        );

        if (!confirmed) return;

        updateApplication(
            selectedApplication.id,
            "rejected",
            null
        );
    }

    // Access restriction for all roles except HR.
    if (!isHR) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                        <ShieldAlert size={28} />
                    </div>

                    <h2 className="mt-5 text-xl font-bold text-gray-900">
                        Access Restricted
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Only HR administrators are authorized to review,
                        accept or reject membership applications.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-7">
            <div>
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                        <ClipboardList size={25} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Membership Applications
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Review applications and manage membership decisions.
                        </p>
                    </div>
                </div>
            </div>

            <ApplicationStats applications={applications} />

            <ApplicationFilters
                search={search}
                filter={filter}
                onSearchChange={setSearch}
                onFilterChange={setFilter}
            />

            <ApplicationsTable
                applications={filteredApplications}
                onView={setSelectedApplication}
            />

            {selectedApplication && (
                <ApplicationDetailsModal
                    application={selectedApplication}
                    onClose={() => setSelectedApplication(null)}
                    onAccept={handleAccept}
                    onReject={handleReject}
                />
            )}
        </div>
    );
}
