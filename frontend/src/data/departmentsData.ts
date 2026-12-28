
export type DepartmentManager = {
    id: number;
    fullName: string;
};

export type Department = {
    id: number;
    name: string;
    description: string;
    managerId: number | null;
};

export const initialDepartmentManagers: DepartmentManager[] = [
    { id: 10, fullName: "Karim Bouzid" },
    { id: 11, fullName: "Amine Haddad" },
    { id: 12, fullName: "Yasmine Saidi" },
    { id: 13, fullName: "Sofiane Merabet" },
];

export const DEMO_USER = {
    id: 1,
    username: "admin",
    role: "HR" as "Club Leader" | "HR" | "Department Manager",
    departmentId: 2,
    memberId: 1,
};

export const initialDepartments: Department[] = [
    {
        id: 1,
        name: "Development",
        description: "Software development, programming and technical projects.",
        managerId: 10,
    },
    {
        id: 2,
        name: "Design",
        description: "Graphic design, UI/UX and creative activities.",
        managerId: 11,
    },
    {
        id: 3,
        name: "Media",
        description: "Communication, photography and content creation.",
        managerId: 12,
    },
    {
        id: 4,
        name: "Events",
        description: "Organization of events, workshops and club activities.",
        managerId: 13,
    },
];

const DEPARTMENTS_STORAGE_KEY = "campuspulse-demo-departments";

export function getDepartments(): Department[] {
    if (typeof window === "undefined") {
        return initialDepartments;
    }

    try {
        const saved = window.localStorage.getItem(DEPARTMENTS_STORAGE_KEY);

        return saved
            ? (JSON.parse(saved) as Department[])
            : initialDepartments;
    } catch {
        return initialDepartments;
    }
}

export function saveDepartments(departments: Department[]): void {
    if (typeof window !== "undefined") {
        window.localStorage.setItem(
            DEPARTMENTS_STORAGE_KEY,
            JSON.stringify(departments)
        );
    }
}
