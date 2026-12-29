export type Member = {
    id: number;
    fullName: string;
    email: string;
    phone: string | null;
    departmentId: number | null;
    status: "active" | "inactive";
    joinedAt: string;
};

export const initialMembers: Member[] = [
    { id: 10, fullName: "Karim Bouzid", email: "karim.bouzid@example.com", phone: null, departmentId: 1, status: "active", joinedAt: "2025-08-01" },
    { id: 11, fullName: "Amine Haddad", email: "amine.haddad@example.com", phone: null, departmentId: 2, status: "active", joinedAt: "2025-08-01" },
    { id: 12, fullName: "Yasmine Saidi", email: "yasmine.saidi@example.com", phone: null, departmentId: 3, status: "active", joinedAt: "2025-08-01" },
    { id: 13, fullName: "Sofiane Merabet", email: "sofiane.merabet@example.com", phone: null, departmentId: 4, status: "active", joinedAt: "2025-08-01" },
    { id: 1, fullName: "Ahmed Benali", email: "ahmed.benali@example.com", phone: "0550123456", departmentId: 1, status: "active", joinedAt: "2025-09-15" },
    { id: 2, fullName: "Sara Mansouri", email: "sara.mansouri@example.com", phone: "0661234567", departmentId: 2, status: "active", joinedAt: "2025-10-02" },
    { id: 3, fullName: "Yacine Boudiaf", email: "yacine.boudiaf@example.com", phone: "0770345678", departmentId: 1, status: "inactive", joinedAt: "2025-08-20" },
    { id: 4, fullName: "Lina Haddad", email: "lina.haddad@example.com", phone: "0556789012", departmentId: 3, status: "active", joinedAt: "2025-11-10" },
    { id: 5, fullName: "Omar Khelifi", email: "omar.khelifi@example.com", phone: "0669876543", departmentId: 2, status: "active", joinedAt: "2025-11-18" },
    { id: 6, fullName: "Nour Belkacem", email: "nour.belkacem@example.com", phone: "0771234567", departmentId: 4, status: "inactive", joinedAt: "2025-07-05" },
    { id: 7, fullName: "Yacine Amrani", email: "yacine@example.com", phone: "0770123456", departmentId: 1, status: "active", joinedAt: "2026-12-17" },
];
