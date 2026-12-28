
// ===============================
// Mission.jsx
// ===============================

export default function Mission() {
  return (
    <section className="py-20 bg-green-50">
      <div className="max-w-7xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">
            Our Mission
          </h2>

          <p className="mt-3 text-base text-gray-600">
            Building a future where no food goes to waste and no one goes hungry.
          </p>
        </div>

        {/* Mission Card */}
        <div className="bg-white border border-green-100 rounded-xl p-8 shadow-md">

          <p className="text-gray-700 text-base leading-7 text-center">
            At <span className="font-semibold text-green-700">ReDine</span>, our
            mission is to bridge the gap between food donors and people in need.
            We aim to reduce food waste by creating a simple, secure, and
            community-driven platform that makes food sharing accessible,
            efficient, and impactful.
          </p>

        </div>

      </div>
    </section>
  );
}
