import { FaSeedling, FaHandsHelping, FaGlobe } from "react-icons/fa";

export default function Story() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">

        {/* Heading */}
        <div className="text-center mb-14">
          <span className="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
            Our Story
          </span>

          <h2 className="text-4xl font-bold text-gray-900 mt-5">
            Why We Created <span className="text-green-600">ReDine</span>
          </h2>

          <p className="mt-6 text-lg text-gray-600 max-w-3xl mx-auto leading-8">
            Every day, large amounts of perfectly edible food are wasted while
            many people struggle to access nutritious meals. ReDine was created
            to bridge this gap by connecting food donors with people and
            organizations in need through a simple, secure, and reliable
            platform.
          </p>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-8">

          <div className="bg-green-50 rounded-2xl p-8 text-center shadow-sm hover:shadow-lg transition">
            <FaSeedling className="text-5xl text-green-600 mx-auto mb-5" />

            <h3 className="text-xl font-semibold mb-3">
              Reduce Food Waste
            </h3>

            <p className="text-gray-600">
              Prevent nutritious food from being discarded and give it a
              meaningful purpose.
            </p>
          </div>

          <div className="bg-green-50 rounded-2xl p-8 text-center shadow-sm hover:shadow-lg transition">
            <FaHandsHelping className="text-5xl text-green-600 mx-auto mb-5" />

            <h3 className="text-xl font-semibold mb-3">
              Help Communities
            </h3>

            <p className="text-gray-600">
              Connect donors, NGOs, shelters, and families through a trusted
              food-sharing network.
            </p>
          </div>

          <div className="bg-green-50 rounded-2xl p-8 text-center shadow-sm hover:shadow-lg transition">
            <FaGlobe className="text-5xl text-green-600 mx-auto mb-5" />

            <h3 className="text-xl font-semibold mb-3">
              Build a Better Future
            </h3>

            <p className="text-gray-600">
              Encourage responsible food sharing and create a sustainable,
              hunger-free society.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}