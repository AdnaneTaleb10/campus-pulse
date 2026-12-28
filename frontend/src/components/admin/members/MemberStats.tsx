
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
    const stats = [
        {
            label: "Total members",
            value: total,
            icon: "👥",
            color: "bg-indigo-100 text-indigo-600",
        },
        {
            label: "Active members",
            value: active,
            icon: "✓",
            color: "bg-green-100 text-green-600",
        },
        {
            label: "Inactive members",
            value: inactive,
            icon: "−",
            color: "bg-red-100 text-red-600",
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {stats.map((stat) => (
                <div
                    key={stat.label}
                    className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">{stat.label}</p>
                            <h3 className="text-2xl font-bold text-gray-800 mt-2">
                                {stat.value}
                            </h3>
                        </div>

                        <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${stat.color}`}
                        >
                            {stat.icon}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
