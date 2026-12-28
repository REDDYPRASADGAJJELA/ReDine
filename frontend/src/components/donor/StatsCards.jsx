
export default function StatsCards({
  donations = [],
  requests = [],
}) {
  const totalDonations = donations.length;

  const availableDonations = donations.filter(
    (d) => d.status === "Available"
  ).length;

  const unavailableDonations = donations.filter(
    (d) => d.status === "Unavailable"
  ).length;

  const pendingRequests = requests.filter(
    (r) => r.status === "Pending"
  ).length;

  const approvedRequests = requests.filter(
    (r) => r.status === "Approved"
  ).length;

  const mealsShared = donations.reduce((total, donation) => {
    const serves = parseInt(donation.serves, 10);
    return total + (isNaN(serves) ? 0 : serves);
  }, 0);

  const stats = [
    {
      title: "Meals Shared",
      value: mealsShared,
    },
    {
      title: "Total Donations",
      value: totalDonations,
    },
    {
      title: "Available Donations",
      value: availableDonations,
    },
    {
      title: "Pending Requests",
      value: pendingRequests,
    },
    {
      title: "Approved Requests",
      value: approvedRequests,
    },
  ];

  return (
    <div className="w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 items-center">
      {stats.map((item, index) => (
        <div
          key={item.title}
          className={`
            min-w-0
            px-4
            py-3
            ${index !== stats.length - 1
              ? "lg:border-r lg:border-gray-300"
              : ""}
            ${index < stats.length - 1
              ? "border-b border-gray-300 lg:border-b-0"
              : ""}
            ${index % 2 === 0
              ? "border-r border-gray-300 sm:border-r-0 lg:border-r"
              : ""}
            ${index === 1
              ? "sm:border-r sm:border-gray-300 lg:border-r"
              : ""}
            ${index === 2
              ? "sm:border-r sm:border-gray-300 lg:border-r"
              : ""}
            text-left
          `}
        >
          <p className="text-2xl font-semibold text-gray-900 leading-tight tabular-nums">
            {item.value}
          </p>

          <p className="mt-1 text-sm font-medium text-gray-900 leading-5">
            {item.title}
          </p>
        </div>
      ))}
    </div>
  );
}
