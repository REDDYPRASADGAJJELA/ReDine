
export default function Stats() {
  const stats = [
    {
      icon: "🍽️",
      value: "10,000+",
      label: "Meals Shared",
    },
    {
      icon: "👥",
      value: "500+",
      label: "Food Donors",
    },
    {
      icon: "❤️",
      value: "150+",
      label: "NGOs Connected",
    },
    {
      icon: "🌍",
      value: "25+",
      label: "Cities Served",
    },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-900">
            Our Impact
          </h2>

          <p className="mt-4 text-gray-600 text-base">
            Making a difference in communities every day.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">

          {stats.map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-3 shadow-lg hover:shadow-2xl hover:-translate-y-3 transition-all duration-300 cursor-pointer border border-green-100 hover:rotate-3"
            >
              <div className="text-4xl mb-4">
                {item.icon}
              </div>

              <h3 className="text-2xl font-bold text-green-700">
                {item.value}
              </h3>

              <p className="mt-2 text-sm text-gray-600">
                {item.label}
              </p>
            </div>
          ))}

        </div>

      </div>
    </section>
  );
}
