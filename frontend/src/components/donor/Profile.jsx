import { useEffect, useState } from "react";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaUserTag,
  FaEdit,
  FaSave,
  FaTimes,
} from "react-icons/fa";

import {
  getProfile,
  updateProfile,
} from "../../services/AuthService";

export default function Profile() {
  const [user, setUser] = useState(null);

  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await getProfile();

      setUser(data);

      setFormData({
        name: data.name,
        phone: data.phone || "",
      });
    } catch (err) {
      console.log(err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async () => {
    if (formData.name.trim().length < 3) {
      alert("Name must contain at least 3 characters.");
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.phone)) {
      alert("Phone number must contain exactly 10 digits.");
      return;
    }

    try {
      setLoading(true);

      const updatedUser = await updateProfile(formData);

      setUser(updatedUser);

      setEditing(false);

      setMessage("✅ Profile updated successfully!");

      setTimeout(() => {
        setMessage("");
      }, 2500);
    } catch (err) {
      alert(err.detail || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-6 px-4">

      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden">

        {/* Header */}

        <div className="bg-gradient-to-r from-green-700 to-green-600 h-28 relative">

          <div className="absolute left-1/2 -translate-x-1/2 top-14">

            <div className="w-24 h-24 rounded-full bg-white shadow-xl flex items-center justify-center">

              <div className="w-20 h-20 rounded-full bg-green-700 flex items-center justify-center text-white text-4xl font-bold">

                {user.name.charAt(0).toUpperCase()}

              </div>

            </div>

          </div>

        </div>

        <div className="pt-16 pb-8 px-6">

          <div className="text-center">

            <h1 className="text-3xl font-bold text-gray-800">

              {user.name}

            </h1>

            <span className="inline-flex items-center mt-3 px-4 py-1 rounded-full bg-green-100 text-green-700 text-sm font-semibold">

              🟢 {user.role}

            </span>

          </div>

          {message && (
            <div className="mt-6 bg-green-100 border border-green-300 text-green-700 rounded-lg p-3 text-center font-medium">
              {message}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4 mt-8">

            {/* Name */}

            <div className="bg-gray-50 p-4 rounded-xl border">

              <div className="flex items-center gap-2 text-green-700 mb-2">

                <FaUser />

                <span className="font-semibold">Full Name</span>

              </div>

              {editing ? (
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-2"
                />
              ) : (
                <p>{user.name}</p>
              )}

            </div>

            {/* Email */}

            <div className="bg-gray-50 p-4 rounded-xl border">

              <div className="flex items-center gap-2 text-green-700 mb-2">

                <FaEnvelope />

                <span className="font-semibold">Email</span>

              </div>

              <input
                value={user.email}
                disabled
                className="w-full border rounded-lg p-2 bg-gray-100 cursor-not-allowed"
              />

            </div>

            {/* Phone */}

            <div className="bg-gray-50 p-4 rounded-xl border">

              <div className="flex items-center gap-2 text-green-700 mb-2">

                <FaPhone />

                <span className="font-semibold">Phone</span>

              </div>

              {editing ? (
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-2"
                />
              ) : (
                <p>{user.phone || "Not Available"}</p>
              )}

            </div>

            {/* Role */}

            <div className="bg-gray-50 p-4 rounded-xl border">

              <div className="flex items-center gap-2 text-green-700 mb-2">

                <FaUserTag />

                <span className="font-semibold">Role</span>

              </div>

              <input
                value={user.role}
                disabled
                className="w-full border rounded-lg p-2 bg-gray-100 capitalize cursor-not-allowed"
              />

            </div>

          </div>

          <div className="flex justify-center gap-3 mt-8">

            {!editing ? (

              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-5 py-2 rounded-lg transition"
              >
                <FaEdit />
                Edit Profile
              </button>

            ) : (

              <>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-5 py-2 rounded-lg transition disabled:opacity-60"
                >
                  <FaSave />

                  {loading ? "Saving..." : "Save Changes"}

                </button>

                <button
                  onClick={() => {
                    setEditing(false);

                    setFormData({
                      name: user.name,
                      phone: user.phone || "",
                    });
                  }}
                  className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-5 py-2 rounded-lg transition"
                >
                  <FaTimes />
                  Cancel
                </button>
              </>

            )}

          </div>

        </div>

      </div>

    </div>
  );
}