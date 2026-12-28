// ===============================
// QuickActions.jsx
// ===============================

export default function QuickActions() {
  const actions = [
    {
      icon: "➕",
      title: "Donate Food",
      description: "Add a new food donation",
      color: "bg-green-600",
    },
    {
      icon: "📋",
      title: "View Requests",
      description: "Check food requests",
      color: "bg-blue-600",
    },
    {
      icon: "📦",
      title: "My Donations",
      description: "See donation history",
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="mt-10">

      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Quick Actions
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {actions.map((action, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 p-6 border border-gray-100 cursor-pointer"
          >

            <div
              className={`${action.color} w-14 h-14 rounded-xl flex items-center justify-center text-white text-2xl`}
            >
              {action.icon}
            </div>

            <h3 className="mt-5 text-xl font-semibold text-gray-800">
              {action.title}
            </h3>

            <p className="mt-2 text-gray-500">
              {action.description}
            </p>

          </div>
        ))}

      </div>

    </div>
  );
}