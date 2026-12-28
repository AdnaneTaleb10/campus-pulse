
export type ApplicationStatus =
    | "pending"
    | "accepted"
    | "rejected";

export type MembershipApplication = {
    id: number;
    fullName: string;
    email: string;
    phone: string | null;
    departmentId: number | null;
    answers: string | null;
    status: ApplicationStatus;
    reviewedBy: number | null;
    submittedAt: string;
    reviewedAt: string | null;
};

export const initialApplications: MembershipApplication[] = [
    {
        id: 1,
        fullName: "Ahmed Benali",
        email: "ahmed@example.com",
        phone: "0550123456",
        departmentId: null,
        answers: JSON.stringify({
            motivation: "I want to improve my programming skills.",
            experience: "Basic knowledge of JavaScript and Python.",
        }),
        status: "pending",
        reviewedBy: null,
        submittedAt: "2026-12-20",
        reviewedAt: null,
    },
    {
        id: 2,
        fullName: "Sara Mansouri",
        email: "sara@example.com",
        phone: "0660123456",
        departmentId: null,
        answers: JSON.stringify({
            motivation: "I am interested in graphic design.",
            experience: "I have experience with Figma.",
        }),
        status: "pending",
        reviewedBy: null,
        submittedAt: "2026-12-21",
        reviewedAt: null,
    },
    {
        id: 3,
        fullName: "Yacine Amrani",
        email: "yacine@example.com",
        phone: "0770123456",
        departmentId: 1,
        answers: null,
        status: "accepted",
        reviewedBy: 2,
        submittedAt: "2026-12-15",
        reviewedAt: "2026-12-17",
    },
    {
        id: 4,
        fullName: "Lina Haddad",
        email: "lina@example.com",
        phone: "0550987654",
        departmentId: null,
        answers: null,
        status: "rejected",
        reviewedBy: 2,
        submittedAt: "2026-12-10",
        reviewedAt: "2026-12-12",
    },
];

export const departmentOptions = [
    { id: 1, name: "Development" },
    { id: 2, name: "Design" },
    { id: 3, name: "Media" },
    { id: 4, name: "Events" },
];
