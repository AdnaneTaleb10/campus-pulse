export type Department = {
  id: number;
  name: string;
  description: string;
};

export const initialDepartments: Department[] = [
  {
    id: 1,
    name: "Development",
    description:
      "Software engineering, frontend and backend development, mobile applications, APIs and technical projects.",
  },
  {
    id: 2,
    name: "Design",
    description:
      "UI/UX design, graphic design, branding, prototyping and creative digital experiences.",
  },
  {
    id: 3,
    name: "Media",
    description:
      "Photography, videography, communication, social media and digital content production.",
  },
  {
    id: 4,
    name: "Events",
    description:
      "Planning, coordination and delivery of workshops, conferences, competitions and club activities.",
  },
];
