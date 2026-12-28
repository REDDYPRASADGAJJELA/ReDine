
export default function UserTypes() {
  const users = [
    {
      icon: "👨‍🍳",
      title: "Food Donor",
      description:
        "Restaurants, hotels, caterers, event organizers, and individuals can donate safe surplus food.",
    },
    {
      icon: "🏠",
      title: "Food Receiver",
      description:
        "Families, NGOs, orphanages, shelters, and people in need can request available food.",
    },
    {
      icon: "👨‍💼",
      title: "Administrator",
      description:
        "The admin verifies users, manages donations, and ensures the platform runs smoothly.",
    },
  ];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center mb-12">

          <h2 className="text-3xl font-bold text-gray-900">
            Who Can Use ReDine?
          </h2>

          <p className="mt-3 text-base text-gray-600">
            ReDine connects donors, receivers, and administrators on one platform.
          </p>

        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-8">

          {users.map((user, index) => (

            <div
              key={index}
              className="
                bg-green-50
                rounded-xl
                p-8
                text-center
                border
                border-green-100
                shadow-md
                hover:shadow-xl
                hover:-translate-y-2
                transition-all
                duration-300
              "
            >

              <div className="text-5xl mb-5">
                {user.icon}
              </div>

              <h3 className="text-xl font-bold text-green-700 mb-4">
                {user.title}
              </h3>

              <p className="text-sm text-gray-600 leading-7">
                {user.description}
              </p>

            </div>

          ))}

        </div>

      </div>
    </section>
  );
}
