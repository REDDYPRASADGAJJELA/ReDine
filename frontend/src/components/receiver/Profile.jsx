import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserEdit } from "react-icons/fa";
import { getMyProfile } from "../../services/userService";

export default function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await getMyProfile();
      setProfile(data);
    } catch (error) {
      console.error(error);
      alert("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-green-50 flex justify-center items-center">
        <h2 className="text-2xl font-semibold text-green-700">
          Loading Profile...
        </h2>
      </div>
    );
  }

  const initials = profile.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 py-10 flex flex-col items-center">

          {/* Avatar */}
          <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center text-5xl font-bold text-green-700 shadow-lg">
            {initials}
          </div>

          {/* Name */}
          <h1 className="text-3xl font-bold text-white mt-5">
            {profile.name}
          </h1>

          {/* Role */}
          <span className="mt-3 px-5 py-2 rounded-full bg-white text-green-700 font-semibold">
            {profile.role}
          </span>
        </div>

        {/* Body */}
        <div className="p-8">

          <h3 className="text-gray-500 text-sm uppercase tracking-wide mb-2">
            Email Address
          </h3>

          <div className="bg-gray-100 rounded-xl px-4 py-3 text-gray-700 break-all">
            {profile.email}
          </div>

          <button
            onClick={() => navigate("/receiver/edit-profile")}
            className="mt-8 w-full bg-green-700 hover:bg-green-800 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-semibold transition"
          >
            <FaUserEdit />
            Edit Profile
          </button>

        </div>
      </div>
    </div>
  );
}