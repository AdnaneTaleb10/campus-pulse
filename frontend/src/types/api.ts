// Response and request shapes of the backend API.

export type Department = {
  id: number;
  name: string;
  description: string | null;
  manager_member_id: number | null;
  manager_name: string | null;
};

export type MemberStatus = "active" | "inactive";

export type Member = {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  department_id: number | null;
  status: MemberStatus;
  joined_at: string;
  department_name: string | null;
  is_manager: 0 | 1;
  has_account: 0 | 1;
  account_role: "Club Leader" | "HR" | "Department Manager" | null;
};

export type MemberInput = {
  full_name: string;
  email: string;
  phone: string;
  department_id: number | null;
};

export type EventCategory =
  | "Frontend"
  | "Backend"
  | "UI/UX"
  | "Design"
  | "Photography"
  | "Mobile Development"
  | "Cybersecurity";

export type EventStatus = "upcoming" | "ongoing" | "completed" | "cancelled";

export type PublicEvent = {
  id: number;
  title: string;
  description: string | null;
  category: EventCategory;
  event_date: string;
  location: string | null;
  capacity: number | null;
  status: EventStatus;
  department_id: number | null;
  department_name: string | null;
};

export type ClubEvent = PublicEvent & {
  created_by: number | null;
  created_at: string;
};

export type EventInput = {
  title: string;
  description: string;
  category: EventCategory;
  event_date: string;
  location: string;
  capacity: number;
  status: EventStatus;
  department_id: number | null;
};

export type ApplicationStatus = "pending" | "accepted" | "rejected";

export type MembershipApplication = {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  department_id: number | null;
  answers: string | null;
  status: ApplicationStatus;
  reviewed_by: number | null;
  submitted_at: string;
  reviewed_at: string | null;
  department_name: string | null;
};

export type DashboardStats = {
  members: number;
  events: number;
  pendingApplications: number;
  departments: number;
};

export type ActivityAction =
  | "Created"
  | "Updated"
  | "Deleted"
  | "Published"
  | "Unpublished"
  | "Accepted"
  | "Rejected"
  | "Replied"
  | "Restored";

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

/** Lets the same user reverse a change until the offer runs out. */
export type UndoOffer = {
  id: string;
  /** Milliseconds. */
  expires_in: number;
};

export type Undoable = { undo?: UndoOffer };
