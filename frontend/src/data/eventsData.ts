
import { useSyncExternalStore } from "react";

export type EventCategory =
    | "Frontend"
    | "Backend"
    | "UI/UX"
    | "Design"
    | "Photography"
    | "Mobile Development"
    | "Cybersecurity";

export type EventStatus =
    | "upcoming"
    | "ongoing"
    | "completed"
    | "cancelled";

export type ClubEvent = {
    id: number;
    title: string;
    description: string;
    category: EventCategory;
    eventDate: string;
    location: string;
    capacity: number | null;
    status: EventStatus;
    isPublished: boolean;
    departmentId: number;
    createdBy: number | null;
    createdAt: string;
};

let events: ClubEvent[] = [
    {
        id: 1,
        title: "React Development Workshop",
        description:
            "A practical workshop to learn React fundamentals and build your first interactive application.",
        category: "Frontend",
        eventDate: "2027-01-15T09:00",
        location: "Computer Science Department",
        capacity: 30,
        status: "upcoming",
        isPublished: true,
        departmentId: 1,
        createdBy: 1,
        createdAt: "2026-12-20",
    },
    {
        id: 2,
        title: "UI/UX Design Conference",
        description:
            "Discover modern UI/UX principles and learn how to design better digital experiences.",
        category: "UI/UX",
        eventDate: "2027-01-20T10:00",
        location: "University Conference Room",
        capacity: 50,
        status: "upcoming",
        isPublished: true,
        departmentId: 2,
        createdBy: 1,
        createdAt: "2026-12-21",
    },
    {
        id: 3,
        title: "Cybersecurity Introduction",
        description:
            "An introductory session about cybersecurity, common threats and security practices.",
        category: "Cybersecurity",
        eventDate: "2027-02-05T14:00",
        location: "Laboratory 2",
        capacity: 25,
        status: "upcoming",
        isPublished: false,
        departmentId: 3,
        createdBy: 1,
        createdAt: "2026-12-22",
    },
];

let nextId = 4;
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
    data: Omit<ClubEvent, "id" | "createdAt" | "createdBy">
) {
    const newEvent: ClubEvent = {
        ...data,
        id: nextId++,
        createdBy: 1,
        createdAt: new Date().toISOString().slice(0, 10),
    };

    events = [...events, newEvent];
    notify();
}

export function updateEvent(id: number, data: Partial<ClubEvent>) {
    events = events.map((event) =>
        event.id === id ? { ...event, ...data } : event
    );
    notify();
}

export function deleteEvent(id: number) {
    events = events.filter((event) => event.id !== id);
    notify();
}

export function toggleEventPublication(id: number) {
    events = events.map((event) =>
        event.id === id
            ? { ...event, isPublished: !event.isPublished }
            : event
    );
    notify();
}
