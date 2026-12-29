export type Department = {
    id: number;
    name: string;
    description: string;
};

export const initialDepartments: Department[] = [
    { id: 1, name: "Development", description: "Software development, programming and technical projects." },
    { id: 2, name: "Design", description: "Graphic design, UI/UX and creative activities." },
    { id: 3, name: "Media", description: "Communication, photography and content creation." },
    { id: 4, name: "Events", description: "Organization of events, workshops and club activities." },
];
