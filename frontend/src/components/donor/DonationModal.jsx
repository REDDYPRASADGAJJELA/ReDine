
import { useEffect, useState } from "react";
import LocationMap from "../Map/LocationMap";
import api from "../../services/api";

const BACKEND_URL = api.defaults.baseURL;

export default function DonationModal({
  donation,
  onClose,
}) {
  const [remainingTime, setRemainingTime] = useState("");

  useEffect(() => {
    if (!donation?.expiry_time) {
      setRemainingTime("Not Specified");
      return;
    }

    const calculateRemainingTime = () => {
      const expiryDate = new Date(donation.expiry_time);

      if (isNaN(expiryDate.getTime())) {
        setRemainingTime("Not Specified");
        return;
      }

      const remainingMilliseconds =
        expiryDate.getTime() - Date.now();

      if (remainingMilliseconds <= 0) {
        setRemainingTime("Expired");
        return;
      }

      const totalMinutes = Math.ceil(
        remainingMilliseconds / (1000 * 60)
      );

      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      let duration = "";

      if (hours > 0) {
        duration += `${hours} ${hours === 1 ? "Hour" : "Hours"}`;
      }

      if (minutes > 0) {
        duration += `${duration ? " " : ""}${minutes} ${
          minutes === 1 ? "Minute" : "Minutes"
        }`;
      }

      setRemainingTime(duration);
    };

    calculateRemainingTime();

    const timer = setInterval(calculateRemainingTime, 30000);

    return () => clearInterval(timer);
  }, [donation?.expiry_time]);

  if (!donation) return null;

  const isAvailable = donation.status === "Available";

  const imageUrl = donation.image
    ? donation.image.startsWith("http")
      ? donation.image
      : `${BACKEND_URL}${donation.image}`
    : "https://via.placeholder.com/600x300?text=No+Image";

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-11/12 max-w-3xl max-h-[90vh] overflow-y-auto p-6">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-green-700">
            Donation Details
          </h2>

          <button
            onClick={onClose}
            className="text-red-600 text-2xl font-bold"
          >
            ✕
          </button>
        </div>

        {donation.image ? (
          <img
            src={imageUrl}
            alt={donation.food_name}
            className="w-full h-48 object-cover rounded-xl mb-6"
          />
        ) : (
          <div className="w-full h-48 bg-gray-200 rounded-xl flex items-center justify-center mb-6">
            No Image
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">

          <div>
            <strong>Food Name</strong>
            <p>{donation.food_name}</p>
          </div>

          <div>
            <strong>Category</strong>
            <p>{donation.category}</p>
          </div>

          <div>
            <strong>Serves</strong>
            <p>{donation.serves}</p>
          </div>

          <div className="md:col-start-1">
            <strong>Available For</strong>
            <p className="text-gray-800">
              {remainingTime}
            </p>
          </div>

          <div className="md:col-start-1">
            <strong>Status</strong>
            <p
              className={`mt-1 font-medium ${
                isAvailable ? "text-green-600" : "text-red-600"
              }`}
            >
              {donation.status}
            </p>
          </div>

        </div>

        <div className="mt-6">
          <strong>Pickup Address</strong>
          <p>{donation.address}</p>
        </div>

        {donation.location &&
          donation.location.latitude &&
          donation.location.longitude && (
            <div className="mt-6">

              <h3 className="text-xl font-semibold mb-3">
                Pickup Location
              </h3>

              <LocationMap
                latitude={donation.location.latitude}
                longitude={donation.location.longitude}
              />

            </div>
          )}

      </div>
    </div>
  );
}
