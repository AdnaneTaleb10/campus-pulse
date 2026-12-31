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
    { id: 10, fullName: "Karim Bouzid", email: "karim.bouzid@example.com", phone: "0550123401", departmentId: 1, status: "active", joinedAt: "2025-08-01" },
    { id: 11, fullName: "Amine Haddad", email: "amine.haddad@example.com", phone: "0550123402", departmentId: 2, status: "active", joinedAt: "2025-08-01" },
    { id: 12, fullName: "Yasmine Saidi", email: "yasmine.saidi@example.com", phone: "0550123403", departmentId: 3, status: "active", joinedAt: "2025-08-01" },
    { id: 13, fullName: "Sofiane Merabet", email: "sofiane.merabet@example.com", phone: "0550123404", departmentId: 4, status: "active", joinedAt: "2025-08-01" },

    { id: 1, fullName: "Ahmed Benali", email: "ahmed.benali@example.com", phone: "0550123456", departmentId: 1, status: "active", joinedAt: "2025-09-15" },
    { id: 2, fullName: "Sara Mansouri", email: "sara.mansouri@example.com", phone: "0661234567", departmentId: 2, status: "active", joinedAt: "2025-10-02" },
    { id: 3, fullName: "Yacine Boudiaf", email: "yacine.boudiaf@example.com", phone: "0770345678", departmentId: 1, status: "inactive", joinedAt: "2025-08-20" },
    { id: 4, fullName: "Lina Haddad", email: "lina.haddad@example.com", phone: "0556789012", departmentId: 3, status: "active", joinedAt: "2025-11-10" },
    { id: 5, fullName: "Omar Khelifi", email: "omar.khelifi@example.com", phone: "0669876543", departmentId: 2, status: "active", joinedAt: "2025-11-18" },
    { id: 6, fullName: "Nour Belkacem", email: "nour.belkacem@example.com", phone: "0771234567", departmentId: 4, status: "inactive", joinedAt: "2025-07-05" },
    { id: 7, fullName: "Yacine Amrani", email: "yacine.amrani@example.com", phone: "0770123456", departmentId: 1, status: "active", joinedAt: "2026-12-17" },
    { id: 8, fullName: "Meriem Cherif", email: "meriem.cherif@example.com", phone: "0551122334", departmentId: 1, status: "active", joinedAt: "2025-12-03" },
    { id: 9, fullName: "Walid Rahmani", email: "walid.rahmani@example.com", phone: "0662233445", departmentId: 1, status: "active", joinedAt: "2026-01-12" },
    { id: 14, fullName: "Imane Bensalem", email: "imane.bensalem@example.com", phone: "0773344556", departmentId: 1, status: "active", joinedAt: "2026-02-08" },
    { id: 15, fullName: "Riad Belhadj", email: "riad.belhadj@example.com", phone: "0554455667", departmentId: 1, status: "inactive", joinedAt: "2025-10-19" },
    { id: 16, fullName: "Nadia Kaci", email: "nadia.kaci@example.com", phone: "0665566778", departmentId: 1, status: "active", joinedAt: "2026-03-14" },

    { id: 17, fullName: "Amel Zerrouki", email: "amel.zerrouki@example.com", phone: "0556677889", departmentId: 2, status: "active", joinedAt: "2025-09-22" },
    { id: 18, fullName: "Bilal Saad", email: "bilal.saad@example.com", phone: "0667788990", departmentId: 2, status: "active", joinedAt: "2025-11-07" },
    { id: 19, fullName: "Rania Merzougui", email: "rania.merzougui@example.com", phone: "0778899001", departmentId: 2, status: "active", joinedAt: "2026-01-25" },
    { id: 20, fullName: "Ilyes Toumi", email: "ilyes.toumi@example.com", phone: "0559900112", departmentId: 2, status: "inactive", joinedAt: "2025-12-11" },
    { id: 21, fullName: "Chaima Boudjemaa", email: "chaima.b@example.com", phone: "0660011223", departmentId: 2, status: "active", joinedAt: "2026-04-02" },
    { id: 22, fullName: "Anis Gacem", email: "anis.gacem@example.com", phone: "0771122334", departmentId: 2, status: "active", joinedAt: "2026-05-16" },

    { id: 23, fullName: "Lina Haddad", email: "lina.haddad@example.com", phone: "0556789012", departmentId: 3, status: "active", joinedAt: "2025-11-10" },
    { id: 24, fullName: "Nassim Ferhat", email: "nassim.ferhat@example.com", phone: "0662233114", departmentId: 3, status: "active", joinedAt: "2025-12-19" },
    { id: 25, fullName: "Maya Ait Ali", email: "maya.aitali@example.com", phone: "0773344225", departmentId: 3, status: "active", joinedAt: "2026-02-20" },
    { id: 26, fullName: "Adel Benaissa", email: "adel.benaissa@example.com", phone: "0554455336", departmentId: 3, status: "inactive", joinedAt: "2025-10-29" },
    { id: 27, fullName: "Sabrina Amrouche", email: "sabrina.amrouche@example.com", phone: "0665566447", departmentId: 3, status: "active", joinedAt: "2026-06-04" },
    { id: 28, fullName: "Reda Kherbache", email: "reda.kherbache@example.com", phone: "0776677558", departmentId: 3, status: "active", joinedAt: "2026-07-13" },

    { id: 29, fullName: "Sofiane Merabet", email: "sofiane.merabet@example.com", phone: "0550123404", departmentId: 4, status: "active", joinedAt: "2025-08-01" },
    { id: 30, fullName: "Nour Belkacem", email: "nour.belkacem@example.com", phone: "0771234567", departmentId: 4, status: "inactive", joinedAt: "2025-07-05" },
    { id: 31, fullName: "Hichem Ouali", email: "hichem.ouali@example.com", phone: "0667788112", departmentId: 4, status: "active", joinedAt: "2025-09-30" },
    { id: 32, fullName: "Farah Djelloul", email: "farah.djelloul@example.com", phone: "0558899223", departmentId: 4, status: "active", joinedAt: "2026-01-09" },
    { id: 33, fullName: "Mohamed Amine", email: "mohamed.amine@example.com", phone: "0779900334", departmentId: 4, status: "active", joinedAt: "2026-03-27" },
    { id: 34, fullName: "Dounia Belkacem", email: "dounia.belkacem@example.com", phone: "0661100445", departmentId: 4, status: "active", joinedAt: "2026-08-18" },
];