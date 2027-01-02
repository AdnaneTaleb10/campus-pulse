import StatStrip from "../shared/StatStrip";

type Props = {
  managerName: string | null;
  membersCount: number;
  activeMembersCount: number;
  /** null when the viewer has no access to events. */
  eventsCount: number | null;
  upcomingEventsCount: number;
};

export default function DepartmentOverview({
  managerName,
  membersCount,
  activeMembersCount,
  eventsCount,
  upcomingEventsCount,
}: Props) {
  return (
    <StatStrip
      stats={[
        { label: "manager", value: managerName ?? "Not assigned" },
        {
          label: "members",
          value: membersCount,
          note: `${activeMembersCount} active`,
        },
        ...(eventsCount === null
          ? []
          : [
              {
                label: "events",
                value: eventsCount,
                note: `${upcomingEventsCount} upcoming`,
              },
            ]),
      ]}
    />
  );
}
