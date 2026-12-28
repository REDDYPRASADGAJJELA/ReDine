
import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "../dashboard/DashboardLayout";
import StatsCards from "./StatsCards";
import { getMyDonations } from "../../services/donationService";
import { getDonorRequests } from "../../services/requestService";

const REFRESH_INTERVAL = 60 * 1000;

const getExpiryDate = (expiryTime) => {
  if (!expiryTime) return null;

  const date = new Date(expiryTime);
  return Number.isNaN(date.getTime()) ? null : date;
};

const isDonationExpired = (donation) => {
  if (donation.status?.toLowerCase() === "expired") {
    return true;
  }

  const expiryDate = getExpiryDate(donation.expiry_time);

  return expiryDate ? expiryDate.getTime() <= Date.now() : false;
};

const getRiskLevel = (donation) => {
  if (isDonationExpired(donation)) {
    return "Expired";
  }

  const backendRisk = donation.risk_level?.toLowerCase();

  if (backendRisk) {
    if (backendRisk === "safe") return "Safe";
    if (backendRisk === "warning") return "Warning";
    if (backendRisk === "critical") return "Critical";
    if (backendRisk === "expired") return "Expired";
  }

  const expiryDate = getExpiryDate(donation.expiry_time);

  if (!expiryDate) return "Unknown";

  const remainingHours =
    (expiryDate.getTime() - Date.now()) / (1000 * 60 * 60);

  if (remainingHours <= 0) return "Expired";
  if (remainingHours <= 2) return "Critical";
  if (remainingHours <= 4) return "Warning";

  return "Safe";
};

const formatDateTime = (dateValue) => {
  if (!dateValue) return "Not provided";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getRiskStyles = (riskLevel) => {
  switch (riskLevel) {
    case "Safe":
      return "bg-green-100 text-green-700";
    case "Warning":
      return "bg-yellow-100 text-yellow-800";
    case "Critical":
      return "bg-orange-100 text-orange-700";
    case "Expired":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function Dashboard() {
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);

  const loadDashboard = useCallback(async () => {
    try {
      const donationData = await getMyDonations();
      setDonations(Array.isArray(donationData) ? donationData : []);
    } catch (err) {
      console.error("Donation Error:", err);
    }

    try {
      const requestData = await getDonorRequests();
      setRequests(Array.isArray(requestData) ? requestData : []);
    } catch (err) {
      console.error("Request Error:", err);
    }
  }, []);

  useEffect(() => {
    loadDashboard();

    const interval = setInterval(() => {
      loadDashboard();
    }, REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, [loadDashboard]);

  // Hide expired donations from Recent Donations.
  const activeDonations = donations.filter(
    (donation) => !isDonationExpired(donation)
  );

  const expiredCount = donations.length - activeDonations.length;

  const recentDonations = activeDonations
    .slice()
    .reverse()
    .slice(0, 5);

  return (
    <DashboardLayout>
      <h1 className="-mt-1 text-[28px] font-bold text-gray-800">
        Donor Dashboard
      </h1>

      <div className="mt-8">
        <StatsCards
          donations={donations}
          requests={requests}
        />
      </div>

      <div className="mt-8 bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <h2 className="text-xl font-bold">
            Recent Donations
          </h2>

          <span className="text-sm text-gray-500">
            {activeDonations.length} active donations
          </span>
        </div>

        {expiredCount > 0 && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3">
            <p className="text-sm text-red-700">
              {expiredCount} expired{" "}
              {expiredCount === 1
                ? "donation is"
                : "donations are"}{" "}
              hidden from this list.
            </p>
          </div>
        )}

        {recentDonations.length === 0 ? (
          <p className="text-sm text-gray-500">
            No active donations available.
          </p>
        ) : (
          <div className="space-y-2">
            {recentDonations.map((donation) => {
              const riskLevel = getRiskLevel(donation);

              return (
                <div
                  key={donation.id}
                  className="border border-gray-200 rounded-lg p-3 hover:bg-green-50 transition"
                >
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    {/* Donation information */}
                    <div className="flex-1 min-w-[200px]">
                      <h3 className="text-base font-semibold text-gray-800">
                        🍛 {donation.food_name}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        📦 Quantity:{" "}
                        {donation.quantity || "Not provided"}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        👥 Serves:{" "}
                        {donation.serves || "Not provided"}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        🕒 Cooked:{" "}
                        {formatDateTime(donation.cooked_time)}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        ⏳ Expires:{" "}
                        {formatDateTime(donation.expiry_time)}
                      </p>
                    </div>

                    {/* Aligned status and risk badges */}
                    <div className="flex flex-col items-center justify-center gap-2 min-w-[110px]">
                      <span
                        className={`w-[110px] text-center px-3 py-1.5 rounded-full text-[11px] font-semibold ${
                          donation.status?.toLowerCase() === "available"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {donation.status || "Unknown"}
                      </span>

                      <span
                        className={`w-[110px] text-center px-3 py-1.5 rounded-full text-[11px] font-semibold ${getRiskStyles(
                          riskLevel
                        )}`}
                      >
                        {riskLevel} Risk
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
