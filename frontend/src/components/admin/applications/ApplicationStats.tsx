import type { MembershipApplication } from "../../../types/api";
import StatStrip from "../shared/StatStrip";

type Props = {
  applications: MembershipApplication[];
};

export default function ApplicationStats({ applications }: Props) {
  const count = (status: MembershipApplication["status"]) =>
    applications.filter((application) => application.status === status).length;

  return (
    <StatStrip
      stats={[
        { label: "applications", value: applications.length },
        { label: "pending", value: count("pending") },
        { label: "accepted", value: count("accepted") },
        { label: "rejected", value: count("rejected") },
      ]}
    />
  );
}
