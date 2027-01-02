import { useSyncExternalStore } from "react";
import { readLocal, writeLocal } from "./localStore";

export type EventCategory =
  | "Frontend"
  | "Backend"
  | "UI/UX"
  | "Design"
  | "Photography"
  | "Mobile Development"
  | "Cybersecurity";

export type EventStatus = "upcoming" | "ongoing" | "completed" | "cancelled";

export type ClubEvent = {
  id: number;
  title: string;
  description: string;
  category: EventCategory;
  eventDate: string;
  location: string;
  capacity: number | null;
  status: EventStatus;
  departmentId: number;
  createdBy: number | null;
  createdAt: string;
};

const initialEvents: ClubEvent[] = [
  {
    id: 1,
    title: "React Development Workshop",
    description:
      "Build a responsive React application and practise components, props, hooks and state management.",
    category: "Frontend",
    eventDate: "2027-01-15T09:00",
    location: "Computer Science Laboratory 1",
    capacity: 30,
    status: "upcoming",
    departmentId: 1,
    createdBy: 10,
    createdAt: "2026-12-20",
  },
  {
    id: 2,
    title: "REST API with Node.js",
    description:
      "A hands-on introduction to REST principles, Express routes, validation and API testing.",
    category: "Backend",
    eventDate: "2027-01-18T10:00",
    location: "Computer Science Laboratory 2",
    capacity: 25,
    status: "upcoming",
    departmentId: 1,
    createdBy: 10,
    createdAt: "2026-12-21",
  },
  {
    id: 3,
    title: "Git and GitHub Collaboration",
    description:
      "Learn branching, pull requests, resolving conflicts and collaborative workflows.",
    category: "Backend",
    eventDate: "2027-01-22T13:30",
    location: "Room B12",
    capacity: 40,
    status: "upcoming",
    departmentId: 1,
    createdBy: 10,
    createdAt: "2026-12-22",
  },
  {
    id: 4,
    title: "Introduction to Cybersecurity",
    description:
      "Understand common web threats, safe development practices and basic risk assessment.",
    category: "Cybersecurity",
    eventDate: "2027-02-05T14:00",
    location: "Security Lab",
    capacity: 25,
    status: "upcoming",
    departmentId: 1,
    createdBy: 10,
    createdAt: "2026-12-23",
  },
  {
    id: 5,
    title: "Mobile App with React Native",
    description:
      "Discover cross-platform mobile development and create a small application.",
    category: "Mobile Development",
    eventDate: "2027-02-12T09:30",
    location: "Computer Science Laboratory 1",
    capacity: 24,
    status: "upcoming",
    departmentId: 1,
    createdBy: 10,
    createdAt: "2026-12-24",
  },
  {
    id: 6,
    title: "Clean Code Study Session",
    description:
      "Discuss readable code, naming, refactoring and maintainable project structure.",
    category: "Frontend",
    eventDate: "2026-12-18T10:00",
    location: "Room A03",
    capacity: 20,
    status: "completed",
    departmentId: 1,
    createdBy: 10,
    createdAt: "2026-12-01",
  },
  {
    id: 7,
    title: "Figma UI Design Sprint",
    description:
      "Create a complete mobile interface using components, auto layout and prototypes.",
    category: "UI/UX",
    eventDate: "2027-01-16T09:00",
    location: "Design Studio",
    capacity: 20,
    status: "upcoming",
    departmentId: 2,
    createdBy: 11,
    createdAt: "2026-12-20",
  },
  {
    id: 8,
    title: "Brand Identity Workshop",
    description:
      "Explore visual identity, colour systems, typography and logo consistency.",
    category: "Design",
    eventDate: "2027-01-21T10:00",
    location: "Creative Room",
    capacity: 18,
    status: "upcoming",
    departmentId: 2,
    createdBy: 11,
    createdAt: "2026-12-21",
  },
  {
    id: 9,
    title: "UX Research and User Testing",
    description:
      "Practise interview planning, user personas, usability tests and research synthesis.",
    category: "UI/UX",
    eventDate: "2027-02-02T13:00",
    location: "Design Studio",
    capacity: 22,
    status: "upcoming",
    departmentId: 2,
    createdBy: 11,
    createdAt: "2026-12-22",
  },
  {
    id: 10,
    title: "Poster Design Challenge",
    description:
      "A creative challenge to design a poster for the next CampusPulse event.",
    category: "Design",
    eventDate: "2027-02-10T09:00",
    location: "Creative Room",
    capacity: 30,
    status: "upcoming",
    departmentId: 2,
    createdBy: 11,
    createdAt: "2026-12-23",
  },
  {
    id: 11,
    title: "Photography Basics",
    description:
      "Learn composition, lighting, framing and practical camera settings.",
    category: "Photography",
    eventDate: "2027-01-17T09:30",
    location: "Media Room",
    capacity: 15,
    status: "upcoming",
    departmentId: 3,
    createdBy: 12,
    createdAt: "2026-12-20",
  },
  {
    id: 12,
    title: "Video Editing for Social Media",
    description:
      "Produce short videos and learn editing, subtitles and export formats.",
    category: "Photography",
    eventDate: "2027-01-25T14:00",
    location: "Media Studio",
    capacity: 16,
    status: "upcoming",
    departmentId: 3,
    createdBy: 12,
    createdAt: "2026-12-21",
  },
  {
    id: 13,
    title: "Campus Content Day",
    description:
      "Create photo and video content highlighting student projects and club life.",
    category: "Photography",
    eventDate: "2027-02-04T08:30",
    location: "University Campus",
    capacity: 20,
    status: "upcoming",
    departmentId: 3,
    createdBy: 12,
    createdAt: "2026-12-22",
  },
  {
    id: 14,
    title: "Social Media Storytelling",
    description:
      "Plan a content calendar and write engaging stories for student audiences.",
    category: "Design",
    eventDate: "2026-12-15T11:00",
    location: "Media Room",
    capacity: 25,
    status: "completed",
    departmentId: 3,
    createdBy: 12,
    createdAt: "2026-12-01",
  },
  {
    id: 15,
    title: "CampusPulse Annual Meetup",
    description:
      "A gathering for members to review achievements and discover upcoming activities.",
    category: "Design",
    eventDate: "2027-01-19T09:00",
    location: "University Auditorium",
    capacity: 120,
    status: "upcoming",
    departmentId: 4,
    createdBy: 13,
    createdAt: "2026-12-20",
  },
  {
    id: 16,
    title: "Event Planning Masterclass",
    description:
      "Learn budgeting basics, task planning, logistics and event-day coordination.",
    category: "Design",
    eventDate: "2027-01-26T10:00",
    location: "Conference Room",
    capacity: 35,
    status: "upcoming",
    departmentId: 4,
    createdBy: 13,
    createdAt: "2026-12-21",
  },
  {
    id: 17,
    title: "Student Project Exhibition",
    description:
      "Showcase student projects and connect teams with visitors and mentors.",
    category: "Frontend",
    eventDate: "2027-02-08T09:00",
    location: "Main Hall",
    capacity: 100,
    status: "upcoming",
    departmentId: 4,
    createdBy: 13,
    createdAt: "2026-12-22",
  },
  {
    id: 18,
    title: "Volunteer Coordination Meeting",
    description:
      "Prepare volunteer teams, responsibilities and communication for the semester.",
    category: "Design",
    eventDate: "2027-01-05T15:00",
    location: "Meeting Room 2",
    capacity: 20,
    status: "cancelled",
    departmentId: 4,
    createdBy: 13,
    createdAt: "2026-12-10",
  },
  {
    id: 19,
    title: "Introduction to TypeScript",
    description:
      "Practise types, interfaces, generics and safer React component development.",
    category: "Frontend",
    eventDate: "2027-02-16T09:00",
    location: "Computer Science Laboratory 2",
    capacity: 28,
    status: "upcoming",
    departmentId: 1,
    createdBy: 10,
    createdAt: "2026-12-26",
  },
  {
    id: 20,
    title: "Design Systems in Practice",
    description:
      "Build reusable components and document design tokens for a consistent interface.",
    category: "UI/UX",
    eventDate: "2027-02-18T10:00",
    location: "Design Studio",
    capacity: 20,
    status: "upcoming",
    departmentId: 2,
    createdBy: 11,
    createdAt: "2026-12-26",
  },
];

let events: ClubEvent[] = readLocal("events", initialEvents);
let nextId = Math.max(0, ...events.map((event) => event.id)) + 1;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function getSnapshot() {
  return events;
}

export function useEvents() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function addEvent(
  data: Omit<ClubEvent, "id" | "createdAt" | "createdBy">,
  createdBy: number | null = null,
) {
  const newEvent: ClubEvent = {
    ...data,
    id: nextId++,
    createdBy,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  events = [...events, newEvent];
  writeLocal("events", events);
  notify();
}

export function updateEvent(id: number, data: Partial<ClubEvent>) {
  events = events.map((event) =>
    event.id === id ? { ...event, ...data } : event,
  );
  writeLocal("events", events);
  notify();
}

export function deleteEvent(id: number) {
  events = events.filter((event) => event.id !== id);
  writeLocal("events", events);
  notify();
}
