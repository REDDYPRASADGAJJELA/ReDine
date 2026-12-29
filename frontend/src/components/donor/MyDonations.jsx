
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../dashboard/DashBoardLayout";
import {
  getMyDonations,
  deleteDonation,
} from "../../services/donationService";
import DonationModal from "./DonationModal";
import api from "../../services/api";

const BACKEND_URL = api.defaults.baseURL;

export default function MyDonations() {
  const [donations, setDonations] = useState([]);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDonations();
  }, []);

  const formatDateTime = (dateValue) => {
    if (!dateValue) return "Not Provided";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "Not Provided";

    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).replace(",", ",");
  };

  const loadDonations = async () => {
    try {
      const data = await getMyDonations();

      console.log("DONATIONS FROM API:", data);

      const sortedDonations = [...data].sort((a, b) => {
        return (
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
        );
      });

      setDonations(sortedDonations);
    } catch (error) {
      console.error(error);
      alert("Failed to load donations.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this donation?"
    );

    if (!confirmDelete) return;

    try {
      await deleteDonation(id);

      setDonations((prev) =>
        prev.filter((donation) => donation.id !== id)
      );

      alert("Donation deleted successfully!");
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        error.detail ||
        "Failed to delete donation."
      );
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center text-base font-semibold py-20">
          Loading donations...
        </div>
      </DashboardLayout>
    );
  }

  const recentDonations = donations;

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">
          My Donations
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage all your donated food items.
        </p>
      </div>

      <div className="mb-8">
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
          {recentDonations.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">
                🍱
              </div>

              <h2 className="text-xl font-bold text-gray-500">
                No Donations Yet
              </h2>

              <p className="mt-3 text-sm text-gray-400">
                Donate food to help someone today.
              </p>

              <Link
                to="/donate"
                className="inline-flex items-center justify-center mt-6 bg-green-600 hover:bg-green-700 text-white px-8 py-3.5 rounded-xl text-sm font-semibold shadow-sm hover:shadow-md transition-all duration-200"
              >
                <span className="mr-2">+</span>
                Donate Food
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-6">
              {recentDonations.map((donation) => {
                const isExpired =
                  donation.status?.toLowerCase() === "expired";

                const imageUrl = donation.image
                  ? donation.image.startsWith("http")
                    ? donation.image
                    : `${BACKEND_URL}${donation.image}`
                  : "https://via.placeholder.com/600x300?text=No+Image";

                return (
                  <div
                    key={donation.id}
                    className="bg-white rounded-2xl shadow hover:shadow-xl transition duration-300 border overflow-hidden"
                  >
                    <img
                      src={imageUrl}
                      alt={donation.food_name}
                      className="w-full h-56 object-cover"
                    />

                    <div className="p-6">
                      <h2 className="text-lg font-bold text-green-700">
                        {donation.food_name}
                      </h2>

                      <div className="mt-4 space-y-2 text-sm text-gray-700">
                        <p>
                          <strong>Category:</strong>{" "}
                          {donation.category}
                        </p>

                        <p>
                          <strong>Serves:</strong>{" "}
                          {donation.serves}
                        </p>

                        <p>
                          <strong>Address:</strong>{" "}
                          {donation.address}
                        </p>

                        <p>
                          <strong>Cooked Time:</strong>{" "}
                          {formatDateTime(donation.cooked_time)}
                        </p>

                        <p>
                          <strong>Expiry Time:</strong>{" "}
                          {formatDateTime(donation.expiry_time)}
                        </p>

                        {donation.created_at && (
                          <p>
                            <strong>Created:</strong>{" "}
                            {formatDateTime(donation.created_at)}
                          </p>
                        )}

                        <p>
                          <strong>Status:</strong>{" "}
                          <span
                            className={`px-3 py-1 rounded-full text-white text-xs ${
                              donation.status === "Available"
                                ? "bg-green-600"
                                : isExpired
                                ? "bg-gray-600"
                                : "bg-red-600"
                            }`}
                          >
                            {donation.status}
                          </span>
                        </p>

                        {isExpired && (
                          <p className="text-amber-700 text-xs font-medium mt-2">
                            This donation has expired. Editing is no longer available.
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-3 mt-6">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedDonation(donation)
                          }
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition duration-200"
                        >
                          View
                        </button>

                        {!isExpired ? (
                          <Link
                            to={`/edit-donation/${donation.id}`}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition duration-200"
                          >
                            Edit
                          </Link>
                        ) : (
                          <button
                            type="button"
                            disabled
                            title="Expired donations cannot be edited"
                            className="bg-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm font-semibold cursor-not-allowed"
                          >
                            Expired
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(donation.id)
                          }
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition duration-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {selectedDonation && (
        <DonationModal
          donation={selectedDonation}
          onClose={() => setSelectedDonation(null)}
        />
      )}
    </DashboardLayout>
  );
}
