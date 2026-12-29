
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../dashboard/DashBoardLayout";
import {
  getDonationById,
  updateDonation,
} from "../../services/donationService";

export default function EditDonation() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [expired, setExpired] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    food_name: "",
    category: "",
    serves: "",
    address: "",
    image: "",
    cooked_time: "",
    expiry_time: "",
  });

  useEffect(() => {
    loadDonation();
  }, [id]);

  // =====================================
  // Load Donation
  // =====================================
  const loadDonation = async () => {
    setLoading(true);

    try {
      const data = await getDonationById(id);

      setFormData({
        food_name: data.food_name || "",
        category: data.category || "",
        serves: data.serves || "",
        address: data.address || "",
        image: data.image || "",
        cooked_time: data.cooked_time
          ? data.cooked_time.substring(0, 16)
          : "",
        expiry_time: data.expiry_time
          ? data.expiry_time.substring(0, 16)
          : "",
      });

      setExpired(false);
      setErrorMessage("");

    } catch (error) {
      console.error("Failed to load donation:", error);

      // Extract backend error message
      const message =
        error.response?.data?.detail ||
        error.detail ||
        error.message ||
        "";

      // Check whether donation has expired
      if (
        message.toLowerCase().includes("expired")
      ) {
        setExpired(true);
        setErrorMessage(
          "This donation has expired and can no longer be edited or made available to receivers."
        );
      } else {
        setExpired(false);
        setErrorMessage(
          "We couldn't find this donation. It may have been deleted or is no longer accessible."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // Handle Input Changes
  // =====================================
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // =====================================
  // Update Donation
  // =====================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      formData.cooked_time &&
      formData.expiry_time &&
      new Date(formData.expiry_time) <=
        new Date(formData.cooked_time)
    ) {
      alert("Expiry time must be after Cooked Time.");
      return;
    }

    try {
      await updateDonation(id, formData);

      alert("Donation Updated Successfully!");

      navigate("/my-donations");

    } catch (error) {
      console.error("Failed to update donation:", error);

      const message =
        error.response?.data?.detail ||
        error.detail ||
        "Failed to update donation.";

      alert(message);
    }
  };

  // =====================================
  // Loading Screen
  // =====================================
  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center text-base font-bold py-20">
          Loading donation details...
        </div>
      </DashboardLayout>
    );
  }

  // =====================================
  // Expired / Not Found Screen
  // =====================================
  if (errorMessage) {
    return (
      <DashboardLayout>
        <div className="max-w-xl mx-auto mt-12 bg-white rounded-2xl shadow-lg p-8 text-center">

          <div className="flex justify-center mb-5">
            <div className="bg-amber-100 rounded-full p-5">
              {expired ? (
                <span className="text-4xl">⏰</span>
              ) : (
                <span className="text-4xl">🔍</span>
              )}
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-800 mb-3">
            {expired
              ? "Donation Expired"
              : "Donation Not Available"}
          </h1>

          <p className="text-gray-600 text-sm leading-6 mb-6">
            {errorMessage}
          </p>

          {expired && (
            <p className="text-gray-500 text-sm mb-6">
              You can still view this donation in your My Donations
              section, but editing is no longer permitted.
            </p>
          )}

          <button
            type="button"
            onClick={() => navigate("/my-donations")}
            className="bg-green-700 hover:bg-green-800 text-white px-8 py-3 rounded-xl text-sm font-semibold transition duration-200"
          >
            Back to My Donations
          </button>

        </div>
      </DashboardLayout>
    );
  }

  // =====================================
  // Edit Donation Form
  // =====================================
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8">

        <h1 className="text-2xl font-bold mb-8 text-center text-green-700">
          Edit Donation
        </h1>

        <form
          onSubmit={handleSubmit}
          className="grid md:grid-cols-2 gap-6"
        >

          {/* Food Name */}
          <div>
            <label className="block mb-2 text-sm font-semibold">
              Food Name
            </label>

            <input
              type="text"
              name="food_name"
              value={formData.food_name}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 text-sm"
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block mb-2 text-sm font-semibold">
              Category
            </label>

            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 text-sm"
              required
            />
          </div>

          {/* Serves */}
          <div>
            <label className="block mb-2 text-sm font-semibold">
              Serves
            </label>

            <input
              type="number"
              name="serves"
              value={formData.serves}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 text-sm"
              required
            />
          </div>

          {/* Cooked Time */}
          <div>
            <label className="block mb-2 text-sm font-semibold">
              Cooked Time
            </label>

            <input
              type="datetime-local"
              name="cooked_time"
              value={formData.cooked_time}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 text-sm"
            />
          </div>

          {/* Expiry Time */}
          <div>
            <label className="block mb-2 text-sm font-semibold">
              Expiry Time
            </label>

            <input
              type="datetime-local"
              name="expiry_time"
              value={formData.expiry_time}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 text-sm"
            />
          </div>

          {/* Image URL */}
          <div className="md:col-span-2">
            <label className="block mb-2 text-sm font-semibold">
              Image URL
            </label>

            <input
              type="text"
              name="image"
              value={formData.image}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 text-sm"
            />
          </div>

          {/* Pickup Address */}
          <div className="md:col-span-2">
            <label className="block mb-2 text-sm font-semibold">
              Pickup Address
            </label>

            <textarea
              rows="4"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 text-sm"
              required
            />
          </div>

          {/* Buttons */}
          <div className="md:col-span-2 flex justify-center gap-4">

            <button
              type="submit"
              className="bg-green-700 hover:bg-green-800 text-white px-8 py-3 rounded-xl text-sm font-semibold transition duration-200"
            >
              Update Donation
            </button>

            <button
              type="button"
              onClick={() => navigate("/my-donations")}
              className="bg-gray-500 hover:bg-gray-600 text-white px-8 py-3 rounded-xl text-sm font-semibold transition duration-200"
            >
              Cancel
            </button>

          </div>

        </form>
      </div>
    </DashboardLayout>
  );
}
