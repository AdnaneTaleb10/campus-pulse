
export type MemberRole = "Member" | "Team Leader" | "Volunteer";

export type Member = {
    id: number;
    fullName: string;
    email: string;
    phone: string | null;
    departmentId: number | null;
    role: MemberRole;
    status: "active" | "inactive";
    joinedAt: string;
};

export const initialMembers: Member[] = [
    {
        id: 1,
        fullName: "Ahmed Benali",
        email: "ahmed.benali@example.com",
        phone: "0550123456",
        departmentId: 1,
        role: "Team Leader",
        status: "active",
        joinedAt: "2025-09-15",
    },
    {
        id: 2,
        fullName: "Sara Mansouri",
        email: "sara.mansouri@example.com",
        phone: "0661234567",
        departmentId: 2,
        role: "Member",
        status: "active",
        joinedAt: "2025-10-02",
    },
    {
        id: 3,
        fullName: "Yacine Boudiaf",
        email: "yacine.boudiaf@example.com",
        phone: "0770345678",
        departmentId: 1,
        role: "Volunteer",
        status: "inactive",
        joinedAt: "2025-08-20",
    },
    {
        id: 4,
        fullName: "Lina Haddad",
        email: "lina.haddad@example.com",
        phone: "0556789012",
        departmentId: 3,
        role: "Member",
        status: "active",
        joinedAt: "2025-11-10",
    },
    {
        id: 5,
        fullName: "Omar Khelifi",
        email: "omar.khelifi@example.com",
        phone: "0669876543",
        departmentId: 2,
        role: "Team Leader",
        status: "active",
        joinedAt: "2025-11-18",
    },
    {
        id: 6,
        fullName: "Nour Belkacem",
        email: "nour.belkacem@example.com",
        phone: "0771234567",
        departmentId: 4,
        role: "Volunteer",
        status: "inactive",
        joinedAt: "2025-07-05",
    },
];
