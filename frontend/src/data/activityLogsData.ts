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
    departmentId: 1,
    departmentName: "Development",
    createdAt: "2026-12-31T09:15:00",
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
    createdAt: "2026-12-31T10:20:00",
  },
  {
    id: 3,
    actorName: "Karim Bouzid",
    actorRole: "Department Manager",
    action: "Created",
    target: "Event #19",
    description: "Created the Introduction to TypeScript workshop.",
    departmentId: 1,
    departmentName: "Development",
    createdAt: "2026-12-30T14:30:00",
  },
  {
    id: 4,
    actorName: "Admin",
    actorRole: "Club Leader",
    action: "Updated",
    target: "Member #5",
    description: "Updated the contact information of Omar Khelifi.",
    departmentId: 2,
    departmentName: "Design",
    createdAt: "2026-12-30T11:00:00",
  },
  {
    id: 5,
    actorName: "Sara HR",
    actorRole: "HR",
    action: "Rejected",
    target: "Membership Application #4",
    description: "Rejected an incomplete membership application.",
    departmentId: 3,
    departmentName: "Media",
    createdAt: "2026-12-29T16:45:00",
  },
  {
    id: 6,
    actorName: "Amine Haddad",
    actorRole: "Department Manager",
    action: "Published",
    target: "Event #8",
    description: "Published the Brand Identity Workshop.",
    departmentId: 2,
    departmentName: "Design",
    createdAt: "2026-12-29T13:10:00",
  },
  {
    id: 7,
    actorName: "Admin",
    actorRole: "Club Leader",
    action: "Deleted",
    target: "Event #18",
    description: "Removed the cancelled volunteer coordination meeting.",
    departmentId: 4,
    departmentName: "Events",
    createdAt: "2026-12-28T10:00:00",
  },
  {
    id: 8,
    actorName: "Yasmine Saidi",
    actorRole: "Department Manager",
    action: "Updated",
    target: "Event #12",
    description:
      "Updated the location and description of the video editing session.",
    departmentId: 3,
    departmentName: "Media",
    createdAt: "2026-12-28T15:25:00",
  },
  {
    id: 9,
    actorName: "Sofiane Merabet",
    actorRole: "Department Manager",
    action: "Created",
    target: "Event #17",
    description: "Added the Student Project Exhibition to the calendar.",
    departmentId: 4,
    departmentName: "Events",
    createdAt: "2026-12-27T09:45:00",
  },
  {
    id: 10,
    actorName: "Sara HR",
    actorRole: "HR",
    action: "Accepted",
    target: "Membership Application #6",
    description:
      "Accepted Amel Zerrouki's application for the Design department.",
    departmentId: 2,
    departmentName: "Design",
    createdAt: "2026-12-26T12:15:00",
  },
  {
    id: 11,
    actorName: "Karim Bouzid",
    actorRole: "Department Manager",
    action: "Updated",
    target: "Member #14",
    description: "Updated the member's contact details.",
    departmentId: 1,
    departmentName: "Development",
    createdAt: "2026-12-25T16:20:00",
  },
  {
    id: 12,
    actorName: "Admin",
    actorRole: "Club Leader",
    action: "Created",
    target: "Department Manager",
    description: "Created a manager account for the Events department.",
    departmentId: 4,
    departmentName: "Events",
    createdAt: "2026-12-24T10:30:00",
  },
  {
    id: 13,
    actorName: "Sara HR",
    actorRole: "HR",
    action: "Rejected",
    target: "Membership Application #8",
    description:
      "Rejected the application after reviewing the submitted information.",
    departmentId: 3,
    departmentName: "Media",
    createdAt: "2026-12-23T14:00:00",
  },
  {
    id: 14,
    actorName: "Amine Haddad",
    actorRole: "Department Manager",
    action: "Created",
    target: "Event #20",
    description: "Created the Design Systems in Practice workshop.",
    departmentId: 2,
    departmentName: "Design",
    createdAt: "2026-12-22T09:10:00",
  },
  {
    id: 15,
    actorName: "Admin",
    actorRole: "Club Leader",
    action: "Updated",
    target: "Department #3",
    description: "Updated the Media department description.",
    departmentId: 3,
    departmentName: "Media",
    createdAt: "2026-12-21T11:40:00",
  },
  {
    id: 16,
    actorName: "Sofiane Merabet",
    actorRole: "Department Manager",
    action: "Updated",
    target: "Event #15",
    description: "Updated the capacity of the annual meetup.",
    departmentId: 4,
    departmentName: "Events",
    createdAt: "2026-12-20T13:50:00",
  },
];
