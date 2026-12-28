import type { Notification } from "../types/notification";

export const initialNotifications: Notification[] = [
    {
        id: 1,
        title: "New membership application",
        message: "A new membership application has been submitted and requires review.",
        type: "application",
        createdAt: "2026-12-28T10:30:00",
        read: false,
    },
    {
        id: 2,
        title: "Application accepted",
        message: "The membership application of Ahmed Benali has been accepted.",
        type: "application",
        createdAt: "2026-12-27T15:20:00",
        read: false,
    },
    {
        id: 3,
        title: "New contact inquiry",
        message: "A visitor has submitted a new contact inquiry.",
        type: "inquiry",
        createdAt: "2026-12-27T11:00:00",
        read: true,
    },
    {
        id: 4,
        title: "Inquiry requires attention",
        message: "An inquiry is waiting for a response from the responsible staff.",
        type: "inquiry",
        createdAt: "2026-12-26T14:15:00",
        read: false,
    },
    {
        id: 5,
        title: "System notification",
        message: "The club information was successfully updated.",
        type: "system",
        createdAt: "2026-12-25T09:00:00",
        read: true,
    },
    {
        id: 6,
        title: "Application rejected",
        message: "An application decision has been recorded.",
        type: "application",
        createdAt: "2026-12-24T16:45:00",
        read: true,
    },
];