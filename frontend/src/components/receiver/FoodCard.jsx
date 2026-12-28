
import { Link } from "react-router-dom";
import { requestFood } from "../../services/requestService";

const BACKEND_URL = "http://127.0.0.1:8000";

export default function FoodCard({ donation }) {
  const getRemainingMinutes = () => {
    if (!donation.expiry_time) return null;

    const expiryDate = new Date(donation.expiry_time);
    const currentTime = new Date();

    if (Number.isNaN(expiryDate.getTime())) return null;

    return (expiryDate.getTime() - currentTime.getTime()) / 60000;
  };

  const remainingMinutes = getRemainingMinutes();

  const isExpired =
    donation.status === "Expired" ||
    (remainingMinutes !== null && remainingMinutes <= 0);

  const isHighRisk =
    !isExpired &&
    (
      donation.risk_level === "High Risk" ||
      (remainingMinutes !== null &&
        remainingMinutes > 0 &&
        remainingMinutes <= 45)
    );

  const isRequestBlocked = isExpired || isHighRisk;

  const formatRemainingTime = () => {
    if (remainingMinutes === null) return "Expiry time unavailable";

    if (remainingMinutes <= 0) return "Expired";

    const totalMinutes = Math.ceil(remainingMinutes);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    }

    return `${minutes} minutes remaining`;
  };

  const handleRequestFood = async () => {
    if (isRequestBlocked) return;

    try {
      const response = await requestFood(donation.id);
      alert(response.message || "Food Requested Successfully");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to request food.");
    }
  };

  // Build image URL
  const imageUrl = donation.image
    ? donation.image.startsWith("http")
      ? donation.image
      : `${BACKEND_URL}${donation.image}`
    : "https://via.placeholder.com/600x300?text=No+Image";

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300">

      <img
        src={imageUrl}
        alt={donation.food_name}
        className="w-full h-52 object-cover"
        onError={(e) => {
          e.target.src =
            "https://via.placeholder.com/600x300?text=No+Image";
        }}
      />

      <div className="p-5">

        <h2 className="text-lg font-bold text-green-700">
          {donation.food_name}
        </h2>

        <p className="text-sm">
          <strong>Category:</strong> {donation.category}
        </p>

        <p className="text-sm">
          <strong>Quantity:</strong> {donation.quantity}
        </p>

        <p className="text-sm">
          <strong>Serves:</strong> {donation.serves}
        </p>

        <p className="text-sm">
          <strong>Status:</strong> {donation.status}
        </p>

        {/* Expiry Information */}
        <div className="mt-3">

          {isExpired ? (
            <div className="bg-gray-100 text-gray-700 border border-gray-300 rounded-lg p-3">
              <p className="font-bold text-sm">
                Expired
              </p>
              <p className="text-xs mt-1">
                This food donation is no longer available.
              </p>
            </div>
          ) : isHighRisk ? (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3">
              <p className="font-bold text-sm">
                ⚠️ High Risk – Expiring Soon
              </p>
              <p className="text-xs mt-1">
                {formatRemainingTime()}
              </p>
              <p className="text-xs mt-1">
                Requests are blocked because this donation expires within 45 minutes.
              </p>
            </div>
          ) : (
            <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3">
              <p className="font-semibold text-sm">
                {formatRemainingTime()}
              </p>
              <p className="text-xs mt-1">
                Risk Level: {donation.risk_level || "Not available"}
              </p>
            </div>
          )}

        </div>

        <div className="flex gap-3 mt-5">

          <Link
            to={`/food-details/${donation.id}`}
            className="bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-green-800 text-sm font-semibold"
          >
            View Details
          </Link>

          <button
            onClick={handleRequestFood}
            disabled={isRequestBlocked}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              isRequestBlocked
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {isExpired
              ? "Expired"
              : isHighRisk
              ? "Request Blocked"
              : "Request Food"}
          </button>

        </div>

      </div>

    </div>
  );
}
