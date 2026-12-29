
import { useEffect, useState, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";

import ReceiverLayout from "./ReceiverLayout";
import { RequestContext } from "../../context/RequestContext";
import LocationMap from "../Map/LocationMap";

const BACKEND_URL = "http://127.0.0.1:8000";

const formatDateTime = (dateTime) => {
  if (!dateTime) return "Not Provided";

  const date = new Date(dateTime);

  if (Number.isNaN(date.getTime())) {
    return "Not Provided";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const getAvailableFor = (expiryTime) => {
  if (!expiryTime) return "Not Provided";

  const expiry = new Date(expiryTime).getTime();

  if (Number.isNaN(expiry)) return "Not Provided";

  const remaining = expiry - Date.now();

  if (remaining <= 0) return "Expired";

  const totalMinutes = Math.floor(remaining / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours} Hours ${minutes} Minutes`;
  }

  return `${minutes} Minutes`;
};

export default function FoodDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addRequest } = useContext(RequestContext);

  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchDonation = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const response = await axios.get(
          `${BACKEND_URL}/donations/${id}`
        );

        if (!cancelled) {
          setDonation(response.data);
        }
      } catch (error) {
        console.error("Error fetching donation:", error);

        if (!cancelled) {
          setDonation(null);
          setErrorMessage(
            error.response?.data?.detail ||
              "Unable to load this donation. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDonation();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <ReceiverLayout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <h2 className="text-base font-bold text-green-700">
            Loading Food Details...
          </h2>
        </div>
      </ReceiverLayout>
    );
  }

  if (!donation) {
    return (
      <ReceiverLayout>
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-4">
          <h2 className="mb-4 text-2xl font-bold text-red-600">
            Food Not Found
          </h2>

          <p className="mb-6 text-center text-sm text-gray-600">
            {errorMessage || "This donation could not be found."}
          </p>

          <Link
            to="/available-food"
            className="rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            Back to Available Food
          </Link>
        </div>
      </ReceiverLayout>
    );
  }

  // The API may expose donor details as an object or as
  // individual donor fields, depending on its response schema.
  const donor = donation.donor || donation.donor_details || {};

  const donorName =
    donor.name ||
    donation.donor_name ||
    donation.donor?.full_name ||
    "Not Provided";

  const donorEmail =
    donor.email ||
    donation.donor_email ||
    "Not Provided";

  const donorPhone =
    donor.phone ||
    donor.phone_number ||
    donation.donor_phone ||
    donation.donor_phone_number ||
    "Not Provided";

  const imageUrl = donation.image
    ? donation.image.startsWith("http")
      ? donation.image
      : `${BACKEND_URL}${donation.image.startsWith("/") ? "" : "/"}${donation.image}`
    : "https://placehold.co/800x400?text=No+Food+Image";

  const hasCoordinates =
    donation.location &&
    donation.location.latitude != null &&
    donation.location.longitude != null;

  const handleRequestFood = () => {
    if (donation.status?.toLowerCase() !== "available") {
      alert("This donation is no longer available.");
      return;
    }

    const confirmRequest = window.confirm(
      "Are you sure you want to request this food?"
    );

    if (!confirmRequest) return;

    const request = {
      id: Date.now(),
      donationId: donation.id,
      foodName: donation.food_name,
      category: donation.category,
      quantity: donation.quantity,
      serves: donation.serves,
      address: donation.address,
      image: donation.image,
      status: "Pending",
      requestedAt: new Date().toLocaleString(),
    };

    addRequest(request);

    alert("Food requested successfully!");
    navigate("/my-requests");
  };

  return (
    <ReceiverLayout>
      <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl bg-white shadow-xl">

        {/* Food Image */}
        <div className="flex h-48 w-full items-center justify-center bg-gray-50 sm:h-56">
          <img
            src={imageUrl}
            alt={donation.food_name || "Donated food"}
            className="h-full w-full object-contain"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src =
                "https://placehold.co/800x400?text=No+Food+Image";
            }}
          />
        </div>

        <div className="p-5 sm:p-8">
          <h1 className="mb-6 text-2xl font-bold text-green-700 sm:text-3xl">
            🍱 {donation.food_name || "Food Donation"}
          </h1>

          <div className="grid gap-8 text-sm sm:grid-cols-2">

            {/* Food Information */}
            <section>
              <h2 className="mb-4 text-lg font-bold text-gray-800">
                Food Information
              </h2>

              <p className="mb-3">
                🍽️ <strong>Category:</strong>{" "}
                {donation.category || "Not Provided"}
              </p>

              <p className="mb-3">
                📦 <strong>Quantity:</strong>{" "}
                {donation.quantity ?? "Not Provided"}
              </p>

              <p className="mb-3">
                👥 <strong>Serves:</strong>{" "}
                {donation.serves ?? "Not Provided"}
              </p>

              <p className="mb-3">
                🍳 <strong>Cooked Time:</strong>{" "}
                {formatDateTime(donation.cooked_time)}
              </p>

              <p className="mb-3">
                ⏰ <strong>Expiry Time:</strong>{" "}
                {formatDateTime(donation.expiry_time)}
              </p>

              <p className="mb-3">
                🕒 <strong>Available For:</strong>{" "}
                {getAvailableFor(donation.expiry_time)}
              </p>
            </section>

            {/* Pickup Information */}
            <section>
              <h2 className="mb-4 text-lg font-bold text-gray-800">
                Pickup Information
              </h2>

              <p className="mb-4">
                📍 <strong>Pickup Address:</strong>{" "}
                {donation.address || "Not Provided"}
              </p>

              <p className="mb-3">
                📌 <strong>Status:</strong>{" "}
                <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  {donation.status || "Unknown"}
                </span>
              </p>
            </section>
          </div>

          {/* Donor Contact Details */}
          <section className="mt-8 rounded-xl border border-green-200 bg-green-50 p-5 sm:p-6">
            <h2 className="mb-5 text-xl font-bold text-green-800">
              👤 Donor Details
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <p className="text-xs font-medium text-gray-500">
                  Donor Name
                </p>

                <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                  {donorName}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-500">
                  Phone Number
                </p>

                {donorPhone !== "Not Provided" ? (
                  <a
                    href={`tel:${donorPhone}`}
                    className="mt-1 inline-block break-words text-sm font-semibold text-green-700 hover:underline"
                  >
                    {donorPhone}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-gray-700">
                    Not Provided
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-gray-500">
                  Email Address
                </p>

                {donorEmail !== "Not Provided" ? (
                  <a
                    href={`mailto:${donorEmail}`}
                    className="mt-1 inline-block break-all text-sm font-semibold text-green-700 hover:underline"
                  >
                    {donorEmail}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-gray-700">
                    Not Provided
                  </p>
                )}
              </div>
            </div>

            {donorName === "Not Provided" &&
              donorEmail === "Not Provided" &&
              donorPhone === "Not Provided" && (
                <p className="mt-5 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  Donor contact information was not included in the API
                  response. The backend donation endpoint must return
                  the associated donor details.
                </p>
              )}
          </section>

          {/* Pickup Location */}
          {hasCoordinates && (
            <section className="mt-8">
              <h2 className="mb-4 text-xl font-bold text-gray-800">
                📍 Pickup Location
              </h2>

              <LocationMap
                latitude={donation.location.latitude}
                longitude={donation.location.longitude}
              />
            </section>
          )}

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={handleRequestFood}
              disabled={donation.status?.toLowerCase() !== "available"}
              className="rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-400 sm:px-8"
            >
              🍽️ Request Food
            </button>

            <Link
              to="/available-food"
              className="rounded-xl bg-gray-600 px-6 py-3 text-center text-sm font-semibold text-white hover:bg-gray-700 sm:px-8"
            >
              ⬅ Back
            </Link>
          </div>

        </div>
      </div>
    </ReceiverLayout>
  );
}
