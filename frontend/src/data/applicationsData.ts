export type ApplicationStatus = "pending" | "accepted" | "rejected";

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
    email: "ahmed.benali@example.com",
    phone: "0550123456",
    departmentId: 1,
    answers: JSON.stringify({
      motivation:
        "I want to improve my programming skills and contribute to real projects.",
      experience: "Basic JavaScript, HTML and Python.",
      availability: "Weekends and two evenings per week.",
    }),
    status: "pending",
    reviewedBy: null,
    submittedAt: "2026-12-28",
    reviewedAt: null,
  },
  {
    id: 2,
    fullName: "Sara Mansouri",
    email: "sara.mansouri@example.com",
    phone: "0661234567",
    departmentId: 2,
    answers: JSON.stringify({
      motivation:
        "I enjoy visual communication and designing useful interfaces.",
      experience: "Figma, Illustrator and basic prototyping.",
      availability: "Three afternoons per week.",
    }),
    status: "pending",
    reviewedBy: null,
    submittedAt: "2026-12-29",
    reviewedAt: null,
  },
  {
    id: 3,
    fullName: "Yacine Amrani",
    email: "yacine.amrani@example.com",
    phone: "0770123456",
    departmentId: 1,
    answers: JSON.stringify({
      motivation: "I would like to collaborate on web applications.",
      experience: "React basics, Git and Python.",
      availability: "Weekends.",
    }),
    status: "accepted",
    reviewedBy: 2,
    submittedAt: "2026-12-15",
    reviewedAt: "2026-12-17",
  },
  {
    id: 4,
    fullName: "Lina Haddad",
    email: "lina.haddad@example.com",
    phone: "0550987654",
    departmentId: 3,
    answers: JSON.stringify({
      motivation: "I want to help document club activities.",
      experience: "Photography and short-form video editing.",
      availability: "Flexible.",
    }),
    status: "rejected",
    reviewedBy: 2,
    submittedAt: "2026-12-10",
    reviewedAt: "2026-12-12",
  },
  {
    id: 5,
    fullName: "Nassim Ferhat",
    email: "nassim.ferhat@example.com",
    phone: "0662233114",
    departmentId: 3,
    answers: JSON.stringify({
      motivation: "I want to develop communication skills.",
      experience: "Managed a student social media page.",
      availability: "Two days per week.",
    }),
    status: "pending",
    reviewedBy: null,
    submittedAt: "2026-12-30",
    reviewedAt: null,
  },
  {
    id: 6,
    fullName: "Amel Zerrouki",
    email: "amel.zerrouki@example.com",
    phone: "0556677889",
    departmentId: 2,
    answers: JSON.stringify({
      motivation: "I want to learn UX research and visual design.",
      experience: "Figma and Canva.",
      availability: "Evenings.",
    }),
    status: "accepted",
    reviewedBy: 20,
    submittedAt: "2026-12-05",
    reviewedAt: "2026-12-08",
  },
  {
    id: 7,
    fullName: "Hichem Ouali",
    email: "hichem.ouali@example.com",
    phone: "0667788112",
    departmentId: 4,
    answers: JSON.stringify({
      motivation: "I like organizing activities and coordinating teams.",
      experience: "Volunteered at two university events.",
      availability: "Weekends and event days.",
    }),
    status: "pending",
    reviewedBy: null,
    submittedAt: "2026-12-30",
    reviewedAt: null,
  },
  {
    id: 8,
    fullName: "Maya Ait Ali",
    email: "maya.aitali@example.com",
    phone: "0773344225",
    departmentId: 3,
    answers: JSON.stringify({
      motivation: "I want to practise photography in a team.",
      experience: "Beginner photography and mobile editing.",
      availability: "Friday and Saturday.",
    }),
    status: "rejected",
    reviewedBy: 20,
    submittedAt: "2026-11-20",
    reviewedAt: "2026-11-23",
  },
  {
    id: 9,
    fullName: "Rania Merzougui",
    email: "rania.merzougui@example.com",
    phone: "0778899001",
    departmentId: 2,
    answers: JSON.stringify({
      motivation: "I want to help create a consistent visual identity.",
      experience: "Logo design and typography.",
      availability: "Three hours weekly.",
    }),
    status: "pending",
    reviewedBy: null,
    submittedAt: "2026-12-31",
    reviewedAt: null,
  },
  {
    id: 10,
    fullName: "Reda Kherbache",
    email: "reda.kherbache@example.com",
    phone: "0776677558",
    departmentId: 3,
    answers: null,
    status: "pending",
    reviewedBy: null,
    submittedAt: "2026-12-31",
    reviewedAt: null,
  },
  {
    id: 11,
    fullName: "Chaima Boudjemaa",
    email: "chaima.b@example.com",
    phone: "0660011223",
    departmentId: 2,
    answers: JSON.stringify({
      motivation: "I am interested in user-centred design.",
      experience: "Academic UI project.",
      availability: "Weekends.",
    }),
    status: "accepted",
    reviewedBy: 2,
    submittedAt: "2026-11-12",
    reviewedAt: "2026-11-16",
  },
  {
    id: 12,
    fullName: "Adel Benaissa",
    email: "adel.benaissa@example.com",
    phone: "0554455336",
    departmentId: null,
    answers: null,
    status: "pending",
    reviewedBy: null,
    submittedAt: "2026-12-31",
    reviewedAt: null,
  },
];
