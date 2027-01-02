import type { Notification } from "../types/notification";

export const initialNotifications: Notification[] = [
  {
    id: 1,
    title: "New membership application",
    message:
      "Ahmed Benali submitted an application to join the Development department.",
    type: "application",
    createdAt: "2026-12-31T10:30:00",
    read: false,
  },
  {
    id: 2,
    title: "Application accepted",
    message: "The application of Yacine Amrani has been accepted by HR.",
    type: "application",
    createdAt: "2026-12-30T15:20:00",
    read: false,
  },
  {
    id: 3,
    title: "New contact inquiry",
    message:
      "A visitor submitted a new contact inquiry through the club website.",
    type: "inquiry",
    createdAt: "2026-12-30T11:00:00",
    read: true,
  },
  {
    id: 4,
    title: "Inquiry requires attention",
    message:
      "An inquiry is waiting for a response from the responsible staff member.",
    type: "inquiry",
    createdAt: "2026-12-29T14:15:00",
    read: false,
  },
  {
    id: 5,
    title: "System notification",
    message: "The club information was successfully updated.",
    type: "system",
    createdAt: "2026-12-28T09:00:00",
    read: true,
  },
  {
    id: 6,
    title: "Application rejected",
    message: "The application of Lina Haddad has been reviewed and rejected.",
    type: "application",
    createdAt: "2026-12-27T16:45:00",
    read: true,
  },
  {
    id: 7,
    title: "Upcoming event",
    message: "React Development Workshop is scheduled for January 15, 2027.",
    type: "system",
    createdAt: "2026-12-27T12:00:00",
    read: false,
  },
  {
    id: 8,
    title: "New membership application",
    message:
      "Nassim Ferhat submitted an application to join the Media department.",
    type: "application",
    createdAt: "2026-12-30T09:40:00",
    read: false,
  },
  {
    id: 9,
    title: "Application accepted",
    message: "Amel Zerrouki has been accepted into the Design department.",
    type: "application",
    createdAt: "2026-12-26T13:25:00",
    read: true,
  },
  {
    id: 10,
    title: "Event updated",
    message:
      "The location for Video Editing for Social Media has been updated.",
    type: "system",
    createdAt: "2026-12-25T10:10:00",
    read: false,
  },
  {
    id: 11,
    title: "New membership application",
    message:
      "Hichem Ouali submitted an application to join the Events department.",
    type: "application",
    createdAt: "2026-12-30T16:05:00",
    read: false,
  },
  {
    id: 12,
    title: "System notification",
    message: "A new department manager account has been activated.",
    type: "system",
    createdAt: "2026-12-24T08:45:00",
    read: true,
  },
  {
    id: 13,
    title: "Inquiry response sent",
    message:
      "A response was sent to a visitor's question about club membership.",
    type: "inquiry",
    createdAt: "2026-12-23T17:20:00",
    read: true,
  },
  {
    id: 14,
    title: "Upcoming event",
    message: "The Figma UI Design Sprint will take place on January 16, 2027.",
    type: "system",
    createdAt: "2026-12-22T12:30:00",
    read: false,
  },
];
