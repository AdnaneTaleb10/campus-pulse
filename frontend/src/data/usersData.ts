export const ROLE_ID = {
    clubLeader: 1,
    hr: 2,
    departmentManager: 3,
} as const;

// Matches the users table; manager membership is derived through memberId and departmentId.
export type UserRecord = {
    id: number;
    username: string;
    passwordHash: string;
    roleId: number;
    memberId: number | null;
    departmentId: number | null;
    isActive: boolean;
    createdAt: string;
};

export const initialUsers: UserRecord[] = [
    { id: 1, username: "admin", passwordHash: "demo-only", roleId: ROLE_ID.clubLeader, memberId: null, departmentId: null, isActive: true, createdAt: "2025-08-01" },
    { id: 2, username: "hr", passwordHash: "demo-only", roleId: ROLE_ID.hr, memberId: null, departmentId: null, isActive: true, createdAt: "2025-08-01" },
    { id: 10, username: "karim.bouzid", passwordHash: "demo-only", roleId: ROLE_ID.departmentManager, memberId: 10, departmentId: 1, isActive: true, createdAt: "2025-08-01" },
    { id: 11, username: "amine.haddad", passwordHash: "demo-only", roleId: ROLE_ID.departmentManager, memberId: 11, departmentId: 2, isActive: true, createdAt: "2025-08-01" },
    { id: 12, username: "yasmine.saidi", passwordHash: "demo-only", roleId: ROLE_ID.departmentManager, memberId: 12, departmentId: 3, isActive: true, createdAt: "2025-08-01" },
    { id: 13, username: "sofiane.merabet", passwordHash: "demo-only", roleId: ROLE_ID.departmentManager, memberId: 13, departmentId: 4, isActive: true, createdAt: "2025-08-01" },
];

export function managerUserForDepartment(users: UserRecord[], departmentId: number) {
    return users.find((user) => user.isActive && user.roleId === ROLE_ID.departmentManager && user.departmentId === departmentId);
}

export function memberIsManager(users: UserRecord[], memberId: number) {
    return users.some((user) => user.isActive && user.roleId === ROLE_ID.departmentManager && user.memberId === memberId);
}
