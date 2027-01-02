import StatStrip from "../shared/StatStrip";

type MemberStatsProps = {
  total: number;
  active: number;
  inactive: number;
};

export default function MemberStats({
  total,
  active,
  inactive,
}: MemberStatsProps) {
  return (
    <StatStrip
      stats={[
        { label: "members", value: total },
        { label: "active", value: active },
        { label: "inactive", value: inactive },
      ]}
    />
  );
}
