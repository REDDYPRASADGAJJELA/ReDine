// ===============================
// RecentDonations.jsx
// ===============================

export default function RecentDonations() {
  const donations = [
    {
      food: "Veg Meals",
      quantity: "25 Meals",
      date: "Today",
      status: "Delivered",
    },
    {
      food: "Rice",
      quantity: "10 Kg",
      date: "Yesterday",
      status: "Pending",
    },
    {
      food: "Fruits",
      quantity: "15 Kg",
      date: "2 Days Ago",
      status: "Delivered",
    },
    {
      food: "Bread",
      quantity: "30 Packs",
      date: "3 Days Ago",
      status: "Completed",
    },
  ];

  return (
    <div className="mt-10 bg-white rounded-2xl shadow-md border border-gray-100 p-6">

      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Recent Donations
      </h2>

      <div className="overflow-x-auto">

        <table className="w-full">

          <thead>

            <tr className="border-b">

              <th className="text-left py-3 text-gray-600">
                Food Name
              </th>

              <th className="text-left py-3 text-gray-600">
                Quantity
              </th>

              <th className="text-left py-3 text-gray-600">
                Date
              </th>

              <th className="text-left py-3 text-gray-600">
                Status
              </th>

            </tr>

          </thead>

          <tbody>

            {donations.map((item, index) => (

              <tr
                key={index}
                className="border-b hover:bg-green-50 transition"
              >

                <td className="py-4">
                  {item.food}
                </td>

                <td>
                  {item.quantity}
                </td>

                <td>
                  {item.date}
                </td>

                <td>

                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium
                    ${
                      item.status === "Delivered"
                        ? "bg-green-100 text-green-700"
                        : item.status === "Pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {item.status}
                  </span>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}