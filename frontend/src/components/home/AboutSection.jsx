
import { FaTrashAlt, FaSearch, FaLink } from "react-icons/fa";

export default function AboutSection() {
  const problems = [
    {
      icon: <FaTrashAlt />,
      title: "Food Wastage",
      description:
        "Surplus food from homes, restaurants and businesses is often discarded instead of being used to help others.",
    },
    {
      icon: <FaSearch />,
      title: "Limited Accessibility",
      description:
        "People and organizations in need may find it difficult to identify nearby sources of available food donations.",
    },
    {
      icon: <FaLink />,
      title: "Lack of Coordination",
      description:
        "Donors and receivers often lack a simple, centralized way to connect and coordinate food donations.",
    },
  ];

  return (
    <section className="bg-white pt-5 pb-10 sm:pt-7 sm:pb-12 lg:pt-8 lg:pb-14">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

        {/* SECTION HEADING */}
        <div className="text-center max-w-4xl mx-auto mb-7">

          <p className="text-sm sm:text-base font-semibold tracking-[0.12em] text-green-700">
            THE PROBLEM
          </p>

          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight tracking-tight text-gray-900">
            Good Food Goes to Waste
            <span className="text-green-700">
              {" "}While People Go Hungry.
            </span>
          </h2>

          <p className="mt-3 text-sm sm:text-base leading-6 text-gray-600 max-w-3xl mx-auto">
            Every day, restaurants, businesses and households have surplus food
            that often goes unused. Meanwhile, many people struggle to access
            regular meals. The gap between food availability and accessibility
            makes it difficult to get usable surplus food to those who need it.
          </p>

        </div>

        {/* PROBLEM AREAS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">

          {problems.map((problem, index) => (
            <div
              key={index}
              className="text-center px-4 py-3"
            >
              <div className="flex justify-center text-2xl text-green-700">
                {problem.icon}
              </div>

              <h3 className="mt-3 text-base font-semibold text-gray-900">
                {problem.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                {problem.description}
              </p>
            </div>
          ))}

        </div>

        {/* CLOSING STATEMENT */}
        <p className="mt-6 text-center text-base font-semibold text-gray-800">
          Good food should reach people, not landfills.
        </p>

      </div>
    </section>
  );
}
