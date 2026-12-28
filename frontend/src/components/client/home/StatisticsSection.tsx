function StatisticsSection() {
  const stats = [
    { value: "1", label: "University Club" },
    { value: "100+", label: "A_Events Yearly" },
    { value: "2500+", label: "Active members" },
    { value: "90%", label: "Satisfaction" },
  ];

  return (
    <section className="bg-white py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 text-center sm:px-6 md:grid-cols-4 lg:px-8">
        {stats.map((stat) => (
          <div key={stat.label}>
            <h2 className="mb-2 text-4xl font-bold text-primary">
              {stat.value}
            </h2>
            <p className="text-gray-600">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default StatisticsSection;
