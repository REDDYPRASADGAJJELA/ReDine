
import { useEffect, useState } from "react";
import ReceiverLayout from "./ReceiverLayout";
import { getAllDonations } from "../../services/donationService";
import { getMyRequests } from "../../services/requestService";
import api from "../../services/api";
import { getToken } from "../../services/authService";

export default function ReceiverDashboard() {
  const [availableFood, setAvailableFood] = useState(0);
  const [myRequests, setMyRequests] = useState(0);
  const [approved, setApproved] = useState(0);

  // ===============================
  // Smart Matching
  // ===============================
  const [location, setLocation] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const [peopleRequired, setPeopleRequired] = useState("");

  const [receiverCoordinates, setReceiverCoordinates] = useState({
    latitude: null,
    longitude: null,
  });

  const [locationLoading, setLocationLoading] = useState(false);
  const [recommendationLoading, setRecommendationLoading] =
    useState(false);

  const [recommendations, setRecommendations] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  // ===============================
  // View Details
  // ===============================
  const [selectedFood, setSelectedFood] = useState(null);

  // ===============================
  // Request Food
  // ===============================
  const [requestLoading, setRequestLoading] = useState(false);

  // ===============================
  // Address Suggestions
  // ===============================
  useEffect(() => {
    const query = location.trim();

    if (query.length < 3 || receiverCoordinates.latitude !== null) {
      setLocationSuggestions([]);
      setSuggestionsLoading(false);
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        setSuggestionsLoading(true);

        const params = new URLSearchParams({
          q: query,
          format: "jsonv2",
          addressdetails: "1",
          limit: "5",
          countrycodes: "in",
        });

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?${params.toString()}`,
          {
            headers: {
              Accept: "application/json",
            },
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load address suggestions.");
        }

        const data = await response.json();

        setLocationSuggestions(Array.isArray(data) ? data : []);
        setShowLocationSuggestions(true);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Address Suggestion Error:", error);
          setLocationSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSuggestionsLoading(false);
        }
      }
    }, 1000);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [location, receiverCoordinates.latitude]);

  useEffect(() => {
    loadDashboard();
  }, []);

  // ===============================
  // Load Dashboard Statistics
  // ===============================
  const loadDashboard = async () => {
    try {
      const [donations, requests] = await Promise.all([
        getAllDonations(),
        getMyRequests(),
      ]);

      setAvailableFood(
        donations.filter((d) => d.status === "Available").length
      );

      setMyRequests(requests.length);

      setApproved(
        requests.filter((r) => r.status === "Approved").length
      );
    } catch (error) {
      console.error("Dashboard Error:", error);
    }
  };

  // ===============================
  // Reverse Geocode Current Location
  // ===============================
  const getAddressFromCoordinates = async (
    latitude,
    longitude
  ) => {
    const url =
      `https://nominatim.openstreetmap.org/reverse` +
      `?lat=${latitude}` +
      `&lon=${longitude}` +
      `&format=json` +
      `&addressdetails=1`;

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(
        "Unable to get your current address."
      );
    }

    const data = await response.json();

    if (!data?.display_name) {
      throw new Error(
        "A readable address could not be found."
      );
    }

    return data.display_name;
  };

  // ===============================
  // Use Current Location
  // ===============================
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert(
        "Location services are not supported by this browser. Please enter your location manually."
      );
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        // Store exact GPS coordinates
        setReceiverCoordinates({
          latitude,
          longitude,
        });

        setLocationSuggestions([]);
        setShowLocationSuggestions(false);

        try {
          const readableAddress =
            await getAddressFromCoordinates(
              latitude,
              longitude
            );

          setLocation(readableAddress);
          setLocationSuggestions([]);
          setShowLocationSuggestions(false);
        } catch (error) {
          console.error(
            "Reverse Geocoding Error:",
            error
          );

          alert(
            "Your current location was detected, but the address could not be displayed. The exact GPS location will still be used for matching."
          );
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error(
          "Geolocation Error:",
          error
        );

        setLocationLoading(false);

        if (error.code === 1) {
          alert(
            "Location permission was denied. Please enter your location manually."
          );
        } else if (error.code === 2) {
          alert(
            "Your location could not be determined. Please enter your location manually."
          );
        } else if (error.code === 3) {
          alert(
            "Getting your location took too long. Please try again."
          );
        } else {
          alert(
            "Unable to get your current location. Please enter your location manually."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // ===============================
  // Handle Manual Location
  // ===============================
  const handleLocationChange = (e) => {
    setLocation(e.target.value);
    setShowLocationSuggestions(true);
    setLocationSuggestions([]);

    // Manually editing the address clears previously selected coordinates.
    setReceiverCoordinates({
      latitude: null,
      longitude: null,
    });
  };

  // ===============================
  // Select Address Suggestion
  // ===============================
  const handleSelectLocation = (suggestion) => {
    setLocation(suggestion.display_name);

    setReceiverCoordinates({
      latitude: Number(suggestion.lat),
      longitude: Number(suggestion.lon),
    });

    setLocationSuggestions([]);
    setShowLocationSuggestions(false);
  };

  // ===============================
  // Find Food Recommendations
  // ===============================
  const handleFindFood = async () => {
    if (!location.trim()) {
      alert(
        "Please enter your location or use Current Location."
      );
      return;
    }

    if (!peopleRequired) {
      alert(
        "Please enter how many people need food."
      );
      return;
    }

    const people = Number(peopleRequired);

    if (
      !Number.isInteger(people) ||
      people < 1
    ) {
      alert(
        "Please enter a valid number of people."
      );
      return;
    }

    try {
      setRecommendationLoading(true);
      setHasSearched(false);
      setRecommendations([]);

      const requestData = {
        people_required: people,
      };

      // Send selected GPS coordinates directly when available.
      // The backend uses the address only when coordinates are not selected.
      if (
        receiverCoordinates.latitude !== null &&
        receiverCoordinates.longitude !== null
      ) {
        requestData.latitude =
          receiverCoordinates.latitude;

        requestData.longitude =
          receiverCoordinates.longitude;
      } else {
        requestData.location = location.trim();
      }

      const response = await api.post(
        "/recommendations/",
        requestData,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      setRecommendations(
        response.data?.recommendations || []
      );

      setHasSearched(true);
    } catch (error) {
      console.error(
        "Recommendation Error:",
        error
      );

      const message =
        error?.response?.data?.detail ||
        "Unable to generate food recommendations.";

      alert(message);
    } finally {
      setRecommendationLoading(false);
    }
  };

  // ===============================
  // Request Food
  // ===============================
  const handleRequestFood = async (food) => {
    if (!food?.donation_id) {
      return;
    }

    const confirmed = window.confirm(
      `Do you want to request "${food.food_name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setRequestLoading(true);

      await api.post(
        "/requests/",
        {
          donation_id: food.donation_id,
        },
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      alert(
        "Food request submitted successfully."
      );

      setSelectedFood(null);

      await loadDashboard();
    } catch (error) {
      console.error(
        "Request Food Error:",
        error
      );

      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        "Unable to submit the food request.";

      alert(message);
    } finally {
      setRequestLoading(false);
    }
  };

  // ===============================
  // Format Date / Time
  // ===============================
  const formatDateTime = (value) => {
    if (!value) {
      return "Not available";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // ===============================
  // Close Modal
  // ===============================
  const closeDetails = () => {
    if (!requestLoading) {
      setSelectedFood(null);
    }
  };

  return (
    <ReceiverLayout>
      {/* Dashboard Heading */}
      <h1 className="text-3xl font-bold text-gray-800 mb-4">
        Receiver Dashboard
      </h1>

      {/* ===============================
          Statistics
      =============================== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
        {/* Available Food */}
        <div className="px-3 py-2 sm:py-3">
          <p className="text-3xl font-bold text-gray-900">
            {availableFood}
          </p>
          <p className="mt-1 text-base font-semibold text-gray-800">
            Available Food
          </p>
        </div>

        {/* My Requests */}
        <div className="px-3 py-2 sm:py-3">
          <p className="text-3xl font-bold text-gray-900">
            {myRequests}
          </p>
          <p className="mt-1 text-base font-semibold text-gray-800">
            My Requests
          </p>
        </div>

        {/* Approved Requests */}
        <div className="px-3 py-2 sm:py-3">
          <p className="text-3xl font-bold text-gray-900">
            {approved}
          </p>
          <p className="mt-1 text-base font-semibold text-gray-800">
            Approved Requests
          </p>
        </div>
      </div>

      {/* ===============================
          Find Food Section
      =============================== */}
      <div className="mt-5 bg-white rounded-2xl shadow-sm border border-gray-100 p-7 sm:p-9 lg:p-10">

        {/* Heading */}
        <div className="flex items-start gap-4 mb-8">
          <div className="w-12 h-12 shrink-0 rounded-xl bg-orange-50 flex items-center justify-center text-2xl">
            🍽️
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
              Find Food For You
            </h2>

            <p className="text-sm text-gray-500 mt-1.5">
              Tell us where you are and how many people need food.
            </p>
          </div>
        </div>

        {/* Location */}
        <div className="mb-7 relative">
          <label className="block mb-2.5 text-sm font-semibold text-gray-700">
            📍 Your Location
          </label>

          <input
            type="text"
            value={location}
            onChange={handleLocationChange}
            onFocus={() => {
              if (
                location.trim().length >= 3 &&
                receiverCoordinates.latitude === null
              ) {
                setShowLocationSuggestions(true);
              }
            }}
            placeholder="123 Main Street, City, Country"
            className="w-full border border-gray-300 rounded-xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition"
          />

          {/* Address Suggestions */}
          {showLocationSuggestions &&
            location.trim().length >= 3 &&
            receiverCoordinates.latitude === null && (
              <div className="absolute z-30 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                {suggestionsLoading ? (
                  <p className="px-5 py-4 text-sm text-gray-500">
                    Searching addresses...
                  </p>
                ) : locationSuggestions.length > 0 ? (
                  <div className="max-h-64 overflow-y-auto">
                    {locationSuggestions.map((suggestion) => (
                      <button
                        key={suggestion.place_id}
                        type="button"
                        onClick={() =>
                          handleSelectLocation(suggestion)
                        }
                        className="w-full px-5 py-3 text-left text-sm text-gray-700 hover:bg-orange-50 border-b border-gray-100 last:border-b-0 transition"
                      >
                        📍 {suggestion.display_name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="px-5 py-4 text-sm text-gray-500">
                    No address suggestions found.
                  </p>
                )}
              </div>
            )}

          <button
            type="button"
            onClick={handleCurrentLocation}
            disabled={locationLoading}
            className={`mt-4 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition ${
              locationLoading
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-gray-900 text-white hover:bg-gray-800"
            }`}
          >
            {locationLoading
              ? "Detecting Location..."
              : "📍 Use Current Location"}
          </button>

          {receiverCoordinates.latitude !== null &&
            receiverCoordinates.longitude !== null && (
              <p className="mt-3 text-xs text-green-600">
                ✓ Exact GPS location detected and ready for matching.
              </p>
            )}
        </div>

        {/* People Required */}
        <div className="mb-7">
          <label className="block mb-2.5 text-sm font-semibold text-gray-700">
            👥 How many people need food?
          </label>

          <input
            type="number"
            min="1"
            max="1000"
            value={peopleRequired}
            onChange={(e) =>
              setPeopleRequired(e.target.value)
            }
            placeholder="5"
            className="w-full sm:max-w-sm border border-gray-300 rounded-xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition"
          />
        </div>

        {/* Find Button */}
        <button
          type="button"
          onClick={handleFindFood}
          disabled={recommendationLoading}
          className={`inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-xl text-sm font-semibold text-white transition ${
            recommendationLoading
              ? "bg-orange-300 cursor-not-allowed"
              : "bg-orange-500 hover:bg-orange-600 shadow-sm"
          }`}
        >
          {recommendationLoading
            ? "Finding Food..."
            : "🍽️ Find Food For Me"}
        </button>
      </div>

      {/* ===============================
          Recommendations
      =============================== */}
      {hasSearched && (
        <div className="mt-8">

          {/* Section Heading */}
          <div className="mb-5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-xl">
                ✨
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                  Recommended For You
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Ranked using your location and serving requirement.
                </p>
              </div>
            </div>
          </div>

          {/* No Results */}
          {recommendations.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
              <div className="text-5xl mb-4">
                🍽️
              </div>

              <h3 className="text-lg font-semibold text-gray-800">
                No matching food found
              </h3>

              <p className="mt-2 text-sm text-gray-500 max-w-md mx-auto">
                We couldn't find an available donation with suitable
                location and serving information.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {recommendations.map((food) => {
                const matchPercentage = Math.min(
                  Math.max(
                    Number(food.match_score) || 0,
                    0
                  ),
                  100
                );

                return (
                  <div
                    key={food.donation_id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition"
                  >

                    {/* Image */}
                    {food.image ? (
                      <img
                        src={`http://127.0.0.1:8000${food.image}`}
                        alt={food.food_name}
                        className="w-full h-48 sm:h-52 object-cover"
                      />
                    ) : (
                      <div className="w-full h-48 sm:h-52 bg-gray-50 flex items-center justify-center text-5xl">
                        🍱
                      </div>
                    )}

                    <div className="p-6">

                      {/* Name + Match */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="text-lg font-bold text-gray-800 truncate">
                            {food.food_name}
                          </h3>

                          <p className="text-sm text-gray-500 mt-1">
                            {food.category}
                          </p>
                        </div>

                        <span className="shrink-0 px-3 py-1.5 rounded-full bg-green-50 text-green-700 text-xs font-bold">
                          {Math.round(matchPercentage)}% Match
                        </span>
                      </div>

                      {/* Quick Information */}
                      <div className="grid grid-cols-2 gap-4 mt-5">

                        <div className="rounded-xl bg-gray-50 border border-gray-100 p-4">
                          <p className="text-xs text-gray-500">
                            Serves
                          </p>

                          <p className="mt-1.5 text-sm font-bold text-gray-800">
                            👥 {food.serves}
                          </p>
                        </div>

                        <div className="rounded-xl bg-gray-50 border border-gray-100 p-4">
                          <p className="text-xs text-gray-500">
                            Distance
                          </p>

                          <p className="mt-1.5 text-sm font-bold text-gray-800">
                            📍 {food.distance_km} km
                          </p>
                        </div>

                      </div>

                      {/* Match Progress */}
                      <div className="mt-5">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-gray-500">
                            Match suitability
                          </span>

                          <span className="text-xs font-bold text-orange-600">
                            {Math.round(matchPercentage)}%
                          </span>
                        </div>

                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-orange-500 rounded-full transition-all"
                            style={{
                              width: `${matchPercentage}%`,
                            }}
                          />
                        </div>
                      </div>

                      {/* Availability + Address */}
                      <div className="mt-5">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-green-500" />

                          <span className="text-sm font-medium text-green-700">
                            {food.status}
                          </span>
                        </div>

                        <p className="mt-3 text-xs text-gray-500">
                          Pickup Address
                        </p>

                        <p className="mt-1.5 text-sm text-gray-700 line-clamp-2">
                          {food.address}
                        </p>
                      </div>

                      {/* View Details */}
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedFood(food)
                        }
                        className="mt-6 w-full border border-gray-800 text-gray-800 py-3 rounded-xl text-sm font-semibold hover:bg-gray-50 transition"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===============================
          Food Details Modal
      =============================== */}
      {selectedFood && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5"
          onClick={closeDetails}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 p-6 border-b border-gray-100">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-orange-50 flex items-center justify-center text-xl">
                  🍽️
                </div>

                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-gray-800 truncate">
                    {selectedFood.food_name}
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    {selectedFood.category}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                disabled={requestLoading}
                className="w-9 h-9 shrink-0 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition text-xl"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">

              {/* Image */}
              {selectedFood.image && (
                <img
                  src={`http://127.0.0.1:8000${selectedFood.image}`}
                  alt={selectedFood.food_name}
                  className="w-full h-52 object-cover rounded-xl mb-6"
                />
              )}

              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500">
                    Serves
                  </p>

                  <p className="mt-1.5 text-sm font-bold text-gray-800">
                    👥 {selectedFood.serves}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500">
                    Distance
                  </p>

                  <p className="mt-1.5 text-sm font-bold text-gray-800">
                    📍 {selectedFood.distance_km} km
                  </p>
                </div>

              </div>

              {/* Status */}
              <div className="mt-5 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">
                  Availability
                </span>

                <span className="px-3 py-1.5 rounded-full bg-green-50 text-green-700 text-xs font-bold">
                  {selectedFood.status}
                </span>
              </div>

              {/* Donor */}
              <div className="mt-6">
                <h3 className="text-sm font-bold text-gray-800 mb-3">
                  Donor Details
                </h3>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-5 space-y-4">

                  {/* Name */}
                  <div className="flex items-start gap-3">
                    <span className="text-lg">
                      👤
                    </span>

                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">
                        Name
                      </p>

                      <p className="text-sm font-semibold text-gray-800">
                        {selectedFood.donor?.name ||
                          "Not available"}
                      </p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start gap-3">
                    <span className="text-lg">
                      ✉️
                    </span>

                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">
                        Email
                      </p>

                      <p className="text-sm font-medium text-gray-800 break-all">
                        {selectedFood.donor?.email ||
                          "Not available"}
                      </p>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start gap-3">
                    <span className="text-lg">
                      📞
                    </span>

                    <div>
                      <p className="text-xs text-gray-500">
                        Phone
                      </p>

                      <p className="text-sm font-medium text-gray-800">
                        {selectedFood.donor?.phone ||
                          "Not available"}
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Pickup Address */}
              <div className="mt-6">
                <h3 className="text-sm font-bold text-gray-800 mb-2.5">
                  Pickup Address
                </h3>

                <div className="rounded-xl bg-orange-50 border border-orange-100 p-5">
                  <p className="text-sm text-gray-700 leading-7">
                    📍 {selectedFood.address}
                  </p>
                </div>
              </div>

              {/* Timing */}
              <div className="mt-6">
                <h3 className="text-sm font-bold text-gray-800 mb-3">
                  Food Timing
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* Cooked Time */}
                  <div className="rounded-xl border border-gray-100 p-4">
                    <p className="text-xs text-gray-500">
                      Cooked Time
                    </p>

                    <p className="mt-1.5 text-sm font-semibold text-gray-800">
                      🕐{" "}
                      {formatDateTime(
                        selectedFood.cooked_time
                      )}
                    </p>
                  </div>

                  {/* Expiry Time */}
                  <div className="rounded-xl border border-gray-100 p-4">
                    <p className="text-xs text-gray-500">
                      Expiry Time
                    </p>

                    <p className="mt-1.5 text-sm font-semibold text-gray-800">
                      ⏳{" "}
                      {formatDateTime(
                        selectedFood.expiry_time
                      )}
                    </p>
                  </div>

                </div>
              </div>

              {/* Request Button */}
              <button
                type="button"
                onClick={() =>
                  handleRequestFood(selectedFood)
                }
                disabled={
                  requestLoading ||
                  selectedFood.status !== "Available"
                }
                className={`mt-7 w-full py-3.5 rounded-xl text-sm text-white font-semibold transition ${
                  requestLoading ||
                  selectedFood.status !== "Available"
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {requestLoading
                  ? "Submitting Request..."
                  : selectedFood.status === "Available"
                  ? "Request Food"
                  : "Food Not Available"}
              </button>

            </div>
          </div>
        </div>
      )}
    </ReceiverLayout>
  );
}
