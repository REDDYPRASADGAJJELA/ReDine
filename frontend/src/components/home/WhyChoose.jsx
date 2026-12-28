
export default function WhyChoose() {
  const features = [
    {
      number: "01",
      title: "Safe Donations",
      description:
        "A platform designed to make food donation and sharing more organized and accessible.",
    },
    {
      number: "02",
      title: "Simple Process",
      description:
        "List surplus food and submit donation requests through a straightforward process.",
    },
    {
      number: "03",
      title: "Reduce Food Waste",
      description:
        "Encourage the redistribution of surplus food instead of letting usable food go to waste.",
    },
    {
      number: "04",
      title: "Community Support",
      description:
        "Connect individuals, restaurants, NGOs and organizations through food sharing.",
    },
    {
      number: "05",
      title: "Nearby Access",
      description:
        "Help receivers discover available food donations based on their location.",
    },
    {
      number: "06",
      title: "Centralized Platform",
      description:
        "Bring food donors and receivers together through one digital platform.",
    },
  ];

  return (
    <section className="bg-white py-10 sm:py-12 lg:py-14">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

        {/* SECTION HEADING */}
        <div className="mb-9 sm:mb-11">
          <p className="text-sm font-semibold tracking-[0.12em] text-green-700">
            WHY REDINE
          </p>

          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-gray-900">
            Why Choose ReDine?
          </h2>

          <p className="mt-3 text-sm sm:text-base text-gray-600 max-w-xl leading-7">
            Making surplus food sharing more accessible, organized and meaningful.
          </p>
        </div>

        {/* FEATURE GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-9">

          {features.map((feature, index) => (
            <div
              key={feature.number}
              className="group border-t border-gray-200 pt-4"
            >

              {/* NUMBER */}
              <div className="text-5xl sm:text-6xl font-extrabold tracking-tight text-gray-200 transition-colors duration-300 group-hover:text-green-700">
                {feature.number}
              </div>

              {/* FEATURE TITLE */}
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                {feature.title}
              </h3>

              {/* DESCRIPTION */}
              <p className="mt-2 text-sm leading-6 text-gray-600 max-w-sm">
                {feature.description}
              </p>

            </div>
          ))}

        </div>

      </div>
    </section>
  );
}
