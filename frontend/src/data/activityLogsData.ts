
export type ActivityAction =
    | "Created"
    | "Updated"
    | "Deleted"
    | "Published"
    | "Unpublished"
    | "Accepted"
    | "Rejected"
    | "Replied";

export type ActivityLog = {
    id: number;
    actorName: string;
    actorRole: "Club Leader" | "HR" | "Department Manager";
    action: ActivityAction;
    target: string;
    description: string;
    departmentId: number | null;
    departmentName: string | null;
    createdAt: string;
};

export const initialActivityLogs: ActivityLog[] = [
    {
        id: 1,
        actorName: "Admin",
        actorRole: "Club Leader",
        action: "Created",
        target: "Department",
        description: "Created the Development department.",
        departmentId: null,
        departmentName: null,
        createdAt: "2026-12-28T09:15:00",
    },
    {
        id: 2,
        actorName: "Sara HR",
        actorRole: "HR",
        action: "Accepted",
        target: "Membership Application #3",
        description: "Accepted the membership application of Yacine Amrani.",
        departmentId: 1,
        departmentName: "Development",
        createdAt: "2026-12-28T10:20:00",
    },
    {
        id: 3,
        actorName: "Ahmed Manager",
        actorRole: "Department Manager",
        action: "Created",
        target: "Event",
        description: "Created a JavaScript workshop.",
        departmentId: 1,
        departmentName: "Development",
        createdAt: "2026-12-27T14:30:00",
    },
    {
        id: 4,
        actorName: "Admin",
        actorRole: "Club Leader",
        action: "Updated",
        target: "Member #5",
        description: "Updated member information.",
        departmentId: 2,
        departmentName: "Design",
        createdAt: "2026-12-27T11:00:00",
    },
    {
        id: 5,
        actorName: "Sara HR",
        actorRole: "HR",
        action: "Rejected",
        target: "Membership Application #4",
        description: "Rejected a membership application.",
        departmentId: 3,
        departmentName: "Media",
        createdAt: "2026-12-26T16:45:00",
    },
    {
        id: 6,
        actorName: "Ahmed Manager",
        actorRole: "Department Manager",
        action: "Published",
        target: "Event #8",
        description: "Published the department's design workshop.",
        departmentId: 2,
        departmentName: "Design",
        createdAt: "2026-12-26T13:10:00",
    },
    {
        id: 7,
        actorName: "Admin",
        actorRole: "Club Leader",
        action: "Deleted",
        target: "Event #2",
        description: "Deleted an outdated event.",
        departmentId: 4,
        departmentName: "Events",
        createdAt: "2026-12-25T10:00:00",
    },
    {
        id: 8,
        actorName: "Ahmed Manager",
        actorRole: "Department Manager",
        action: "Updated",
        target: "Event #8",
        description: "Updated the event description.",
        departmentId: 2,
        departmentName: "Design",
        createdAt: "2026-12-24T15:25:00",
    },
];
