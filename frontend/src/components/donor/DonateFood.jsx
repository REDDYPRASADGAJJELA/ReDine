
import { useEffect, useRef, useState } from "react";
import DashboardLayout from "../dashboard/DashBoardLayout";
import {
  addDonation,
  uploadImage,
} from "../../services/donationService";
import api from "../../services/api";
import LocationMap from "../Map/LocationMap";

const getLocalDateTimeValue = () => {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

const DONATION_DRAFT_KEY = "redine_donate_food_draft_v1";

const EMPTY_DONATION_FORM = {
  foodName: "",
  category: "",
  serves: "",
  cookedTime: "",
  expiryTime: "",
  address: "",
  notes: "",
};

const getSavedDonationDraft = () => {
  try {
    const savedDraft = localStorage.getItem(DONATION_DRAFT_KEY);
    return savedDraft ? JSON.parse(savedDraft) : null;
  } catch (error) {
    console.error("Could not read saved donation draft:", error);
    return null;
  }
};

export default function DonateFood() {
  const [savedDraft] = useState(() => getSavedDonationDraft());

  const [formData, setFormData] = useState(() => ({
    ...EMPTY_DONATION_FORM,
    ...(savedDraft?.formData || {}),
  }));

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [location, setLocation] = useState(() => ({
    latitude: savedDraft?.location?.latitude ?? null,
    longitude: savedDraft?.location?.longitude ?? null,
  }));

  const [locationLoading, setLocationLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const [locationSource, setLocationSource] = useState(
    () => savedDraft?.locationSource ?? null
  );

  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [showAddressSuggestions, setShowAddressSuggestions] =
    useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const fileInputRef = useRef(null);

  // Prevent the draft effect from writing stale values after a successful reset.
  const skipNextDraftSaveRef = useRef(false);

  // ===============================
  // Automatic Draft Saving
  // ===============================
  useEffect(() => {
    if (submitting) return;

    if (skipNextDraftSaveRef.current) {
      skipNextDraftSaveRef.current = false;
      try {
        localStorage.removeItem(DONATION_DRAFT_KEY);
      } catch (error) {
        console.error("Could not clear donation draft:", error);
      }
      return;
    }

    const hasFormValues = Object.values(formData).some(
      (value) => String(value ?? "").trim() !== ""
    );

    const hasCoordinates =
      location.latitude !== null ||
      location.longitude !== null;

    try {
      if (hasFormValues || hasCoordinates) {
        localStorage.setItem(
          DONATION_DRAFT_KEY,
          JSON.stringify({
            formData,
            location,
            locationSource,
          })
        );
      } else {
        localStorage.removeItem(DONATION_DRAFT_KEY);
      }
    } catch (error) {
      console.error("Could not save donation draft:", error);
    }
  }, [formData, location, locationSource, submitting]);

  // ===============================
  // Address Suggestions (MySQL API)
  // ===============================
  useEffect(() => {
    const query = formData.address.trim();

    if (locationSource !== "manual" || query.length < 3) {
      setAddressSuggestions([]);
      setSuggestionsLoading(false);
      setShowAddressSuggestions(false);
      return undefined;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      setSuggestionsLoading(true);
      setAddressSuggestions([]);
      setShowAddressSuggestions(true);

      try {
        const response = await api.get("/locations/search", {
          params: {
            q: query,
            limit: 8,
          },
          signal: controller.signal,
        });

        const suggestions = (response.data.results || [])
          .filter((item) => {
            const latitude = Number(item.latitude);
            const longitude = Number(item.longitude);

            return (
              Number.isFinite(latitude) &&
              Number.isFinite(longitude) &&
              latitude >= -90 &&
              latitude <= 90 &&
              longitude >= -180 &&
              longitude <= 180 &&
              item.label
            );
          })
          .map((item) => ({
            label: item.label,
            latitude: Number(item.latitude),
            longitude: Number(item.longitude),
          }));

        if (!controller.signal.aborted) {
          setAddressSuggestions(suggestions);
          setShowAddressSuggestions(true);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Location Search Error:", error);
          setAddressSuggestions([]);
          setShowAddressSuggestions(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSuggestionsLoading(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [formData.address, locationSource]);

  // ===============================
  // Select Address Suggestion
  // ===============================
  const handleAddressSuggestionSelect = (suggestion) => {
    setFormData((prev) => ({
      ...prev,
      address: suggestion.label,
    }));

    setLocation({
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
    });

    setLocationSource("suggestion");
    setAddressSuggestions([]);
    setShowAddressSuggestions(false);
    setShowMap(false);
  };

  // ===============================
  // Handle Input Change
  // ===============================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "address") {
      setLocation({
        latitude: null,
        longitude: null,
      });

      setLocationSource(value.trim() ? "manual" : null);
      setShowMap(false);
    }

    setSubmitMessage("");
  };

  // ===============================
  // Handle Image
  // ===============================
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // ===============================
  // Reverse Geocode GPS Location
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
        "Unable to get the address for your location."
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
  // Get Current Location
  // ===============================
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert(
        "Location services are not supported by this browser. You can enter the pickup address manually."
      );

      return;
    }

    if (formData.address.trim()) {
      const confirmed = window.confirm(
        "Use your current location instead?\n\n" +
          "Your existing pickup address will be replaced."
      );

      if (!confirmed) {
        return;
      }
    }

    setShowAddressSuggestions(false);
    setAddressSuggestions([]);
    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setLocation({
          latitude,
          longitude,
        });

        try {
          const readableAddress =
            await getAddressFromCoordinates(
              latitude,
              longitude
            );

          setFormData((prev) => ({
            ...prev,
            address: readableAddress,
          }));

          setLocationSource("current");
        } catch (error) {
          console.error("Reverse Geocoding Error:", error);

          setLocationSource("current");

          alert(
            "Your current location was detected, but the address could not be filled automatically. Please enter the pickup address manually."
          );
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error("Geolocation Error:", error);

        setLocationLoading(false);

        if (error.code === 1) {
          alert(
            "Location permission was denied. You can enter the pickup address manually."
          );
        } else if (error.code === 2) {
          alert(
            "Your location could not be determined. Please try again or enter the pickup address manually."
          );
        } else if (error.code === 3) {
          alert(
            "Getting your location took too long. Please try again or enter the pickup address manually."
          );
        } else {
          alert(
            "Unable to fetch your current location. Please enter the pickup address manually."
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
  // Toggle Map
  // ===============================
  const toggleMap = () => {
    if (
      location.latitude === null ||
      location.longitude === null
    ) {
      alert(
        "Use Current Location first to preview the pickup location on the map."
      );

      return;
    }

    setShowMap((prev) => !prev);
  };

  // ===============================
  // Reset Donation Form
  // ===============================
  const resetDonationForm = () => {
    // Clear the saved draft before updating the form state.
    skipNextDraftSaveRef.current = true;

    try {
      localStorage.removeItem(DONATION_DRAFT_KEY);
    } catch (error) {
      console.error("Could not clear saved donation draft:", error);
    }

    setFormData({ ...EMPTY_DONATION_FORM });
    setImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setLocation({
      latitude: null,
      longitude: null,
    });

    setLocationSource(null);
    setShowMap(false);
    setAddressSuggestions([]);
    setShowAddressSuggestions(false);
    setSuggestionsLoading(false);
  };

  // ===============================
  // Submit Donation
  // ===============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("STEP 1: Submit handler started");

    if (submitting) return;

    setSubmitMessage("");

    if (!formData.address.trim()) {
      alert("Please enter the pickup address.");
      return;
    }

    if (!formData.cookedTime || !formData.expiryTime) {
      alert("Please select both preparation and expiry times.");
      return;
    }

    if (formData.expiryTime <= formData.cookedTime) {
      alert("Expiry time must be later than preparation time.");
      return;
    }

    if (formData.cookedTime > getLocalDateTimeValue()) {
      alert("Preparation time cannot be in the future.");
      return;
    }

    setSubmitting(true);

    try {
      let imagePath = null;

      if (image) {
        console.log("STEP 3: Image upload started");

        const uploadResponse = await uploadImage(image);
        imagePath = uploadResponse.image_url;

        console.log("STEP 4: Image upload completed");
      }

      const donationData = {
        food_name: formData.foodName,
        category: formData.category,
        serves: formData.serves,
        address: formData.address,
        cooked_time: formData.cookedTime || null,
        expiry_time: formData.expiryTime || null,
        image: imagePath,
        pickup_latitude: location.latitude,
        pickup_longitude: location.longitude,
      };

      console.log("STEP 5: Calling addDonation", donationData);

      await addDonation(donationData);

      console.log("STEP 6: Donation API completed");

      resetDonationForm();
      setSubmitMessage("Donation added successfully!");
      window.alert("Success! Your donation has been added successfully.");

      console.log("STEP 7: Donation form reset completed");
    } catch (error) {
      console.error("Donation Error:", error);

      alert(
        error?.response?.data?.detail ||
          error?.message ||
          "Failed to add donation."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Donate Food
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Fill in the details below to donate surplus food.
        </p>
      </div>

      {submitMessage && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-semibold text-green-800 shadow-sm"
        >
          <span className="text-xl" aria-hidden="true">✓</span>
          <span>{submitMessage}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8">
        <form
          onSubmit={handleSubmit}
          className="grid md:grid-cols-2 gap-6"
        >
          {/* Food Name */}
          <div>
            <label className="block mb-2 text-sm font-medium">
              Food Name
            </label>

            <input
              type="text"
              name="foodName"
              value={formData.foodName}
              onChange={handleChange}
              placeholder="Eg: Veg Biryani"
              className="w-full border rounded-xl px-4 py-3 text-sm"
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block mb-2 text-sm font-medium">
              Category
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full border rounded-xl px-4 py-3 text-sm"
              required
            >
              <option value="">Select Category</option>
              <option>Rice Meals</option>
              <option>Fruits</option>
              <option>Vegetables</option>
              <option>Bakery</option>
              <option>Beverages</option>
              <option>Packed Food</option>
            </select>
          </div>

          {/* Serves */}
          <div>
            <label className="block mb-2 text-sm font-medium">
              Serves
            </label>

            <input
              type="number"
              name="serves"
              value={formData.serves}
              onChange={handleChange}
              placeholder="How many people?"
              min="1"
              className="w-full border rounded-xl px-4 py-3 text-sm"
              required
            />

            <p className="mt-2 text-xs text-gray-500">
              Approximate number of people this food can serve.
            </p>
          </div>

          {/* Preparation Date and Time */}
          <div>
            <label className="block mb-2 text-sm font-medium">
              Preparation Date &amp; Time
              <span className="text-red-500 ml-1">*</span>
            </label>

            <input
              type="datetime-local"
              name="cookedTime"
              value={formData.cookedTime}
              onChange={handleChange}
              max={getLocalDateTimeValue()}
              className="w-full border rounded-xl px-4 py-3 text-sm"
              required
            />

            <p className="mt-2 text-xs text-gray-500">
              Select the date and time when the food was prepared.
            </p>
          </div>

          {/* Expiry Date and Time */}
          <div>
            <label className="block mb-2 text-sm font-medium">
              Expiry Date &amp; Time
              <span className="text-red-500 ml-1">*</span>
            </label>

            <input
              type="datetime-local"
              name="expiryTime"
              value={formData.expiryTime}
              onChange={handleChange}
              min={formData.cookedTime || undefined}
              className="w-full border rounded-xl px-4 py-3 text-sm"
              required
            />

            <p className="mt-2 text-xs text-gray-500">
              Select when this food should no longer be available.
              It must be later than the preparation time.
            </p>
          </div>

          <div className="md:col-span-2 -mt-3">
            <p className="text-xs text-gray-500">
              Date and time are based on your device's local time
              (IST when your device is set to India).
            </p>
          </div>

          {/* Pickup Address */}
          <div className="md:col-span-2">
            <label className="block mb-2 text-sm font-medium">
              Pickup Address
              <span className="text-red-500 ml-1">*</span>
            </label>

            <div className="relative">
              <textarea
                rows="3"
                name="address"
                value={formData.address}
                onChange={handleChange}
                onFocus={() => {
                  if (
                    locationSource === "manual" &&
                    formData.address.trim().length >= 3
                  ) {
                    setShowAddressSuggestions(true);
                  }
                }}
                onBlur={() => {
                  setTimeout(() => {
                    setShowAddressSuggestions(false);
                  }, 150);
                }}
                placeholder="Start typing the pickup address..."
                className="w-full border rounded-xl px-4 py-3 resize-none text-sm"
                autoComplete="off"
                required
              />

              {showAddressSuggestions &&
                locationSource === "manual" &&
                formData.address.trim().length >= 3 && (
                  <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                    {suggestionsLoading && (
                      <p className="px-4 py-3 text-xs text-gray-500">
                        Searching for locations...
                      </p>
                    )}

                    {!suggestionsLoading &&
                      addressSuggestions.length === 0 && (
                        <p className="px-4 py-3 text-xs text-gray-500">
                          No matching locations found. Try adding
                          the town or district.
                        </p>
                      )}

                    {!suggestionsLoading &&
                      addressSuggestions.map(
                        (suggestion, index) => (
                          <button
                            key={`${suggestion.latitude},${suggestion.longitude},${index}`}
                            type="button"
                            onMouseDown={(event) =>
                              event.preventDefault()
                            }
                            onClick={() =>
                              handleAddressSuggestionSelect(
                                suggestion
                              )
                            }
                            className="flex w-full items-start gap-3 border-b border-gray-100 px-4 py-3 text-left last:border-b-0 hover:bg-gray-50"
                          >
                            <span
                              className="mt-0.5"
                              aria-hidden="true"
                            >
                              📍
                            </span>

                            <span className="text-xs text-gray-800">
                              {suggestion.label}
                            </span>
                          </button>
                        )
                      )}
                  </div>
                )}
            </div>

            <p className="mt-2 text-xs text-gray-500">
              This is the address receivers will see. Type at least
              3 characters and select a suggestion to attach its
              coordinates.
            </p>
          </div>

          {/* Pickup Location */}
          <div className="md:col-span-2">
            <label className="block mb-2 text-sm font-medium">
              Pickup Location
            </label>

            <p className="text-xs text-gray-500 mb-3">
              You can enter the address manually. Current location
              is optional.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={locationLoading}
                className={`px-5 py-3 rounded-xl text-sm text-white transition ${
                  locationLoading
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {locationLoading
                  ? "📍 Detecting Location..."
                  : "📍 Use Current Location"}
              </button>

              {location.latitude !== null &&
                location.longitude !== null && (
                  <button
                    type="button"
                    onClick={toggleMap}
                    className="px-5 py-3 rounded-xl border border-gray-300 bg-white text-sm text-gray-700 hover:bg-gray-50 transition"
                  >
                    🗺️ {showMap ? "Hide Map" : "View on Map"}
                  </button>
                )}
            </div>

            {/* Location Status */}
            {location.latitude !== null &&
              location.longitude !== null && (
                <div className="mt-4 p-4 rounded-xl border border-green-200 bg-green-50">
                  <div className="flex items-start gap-3">
                    <div className="text-green-600 text-xl">
                      ✓
                    </div>

                    <div>
                      <p className="text-sm font-medium text-green-800">
                        Pickup location detected
                      </p>

                      <p className="text-xs text-green-700 mt-1">
                        {locationSource === "current"
                          ? "Your current location has been added to the pickup address."
                          : locationSource === "suggestion"
                            ? "Your selected address and coordinates are ready."
                            : "Pickup location is ready."}
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {/* Optional Map */}
            {showMap &&
              location.latitude !== null &&
              location.longitude !== null && (
                <div className="mt-4 p-4 bg-gray-50 rounded-xl border">
                  <p className="text-xs font-medium text-gray-700 mb-3">
                    Pickup Location Preview
                  </p>

                  <LocationMap
                    latitude={location.latitude}
                    longitude={location.longitude}
                  />
                </div>
              )}
          </div>

          {/* Upload Food Image */}
          <div className="md:col-span-2">
            <label className="block mb-2 text-sm font-medium">
              Upload Food Image
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full border rounded-xl px-4 py-3 text-sm"
            />

            {imagePreview && (
              <div className="mt-4">
                <img
                  src={imagePreview}
                  alt="Food Preview"
                  className="w-72 h-72 object-cover rounded-xl border shadow-md"
                />
              </div>
            )}
          </div>

          {/* Additional Notes */}
          <div className="md:col-span-2">
            <label className="block mb-2 text-sm font-medium">
              Additional Notes
            </label>

            <textarea
              rows="4"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Optional notes..."
              className="w-full border rounded-xl px-4 py-3 resize-none text-sm"
            />
          </div>

          {/* Submit */}
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3 rounded-xl text-sm font-semibold text-white transition ${
                submitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-700 hover:bg-green-800"
              }`}
            >
              {submitting
                ? "Submitting Donation..."
                : "Submit Donation"}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
