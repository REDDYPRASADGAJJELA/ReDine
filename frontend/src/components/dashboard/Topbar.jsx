
import { useEffect, useRef, useState } from "react";
import {
  FaBell,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaUserTag,
  FaEdit,
  FaSave,
  FaTimes,
  FaSignOutAlt,
  FaChevronDown,
} from "react-icons/fa";

import {
  getLoggedInUser,
  getProfile,
  updateProfile,
  logoutUser,
} from "../../services/AuthService";

import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from "../../services/NotificationService";

export default function Topbar({
  title = "Welcome Back 👋",
  subtitle = "",
  compactProfile = false,
}) {
  const [user, setUser] = useState(getLoggedInUser());

  const [notifications, setNotifications] = useState([]);
  const [count, setCount] = useState(0);

  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);

  // Reference for both dropdowns.
  const dropdownRef = useRef(null);

  // Used to refresh relative notification timestamps.
  const [timeRefresh, setTimeRefresh] = useState(0);

  // ==========================================
  // Notification Loading
  // ==========================================

  const loadNotifications = async () => {
    try {
      const list = await getNotifications();
      const unread = await getUnreadCount();

      setNotifications(list);
      setCount(unread);
    } catch (err) {
      console.error("Notification Error:", err);
    }
  };

  useEffect(() => {
    loadNotifications();

    // Refresh notifications periodically.
    const notificationInterval = setInterval(() => {
      loadNotifications();
    }, 30000);

    return () => clearInterval(notificationInterval);
  }, []);

  // ==========================================
  // Update Relative Time Display
  // ==========================================

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRefresh((previous) => previous + 1);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // ==========================================
  // Outside Click and Escape Handling
  // ==========================================

  useEffect(() => {
    if (!notificationOpen && !profileOpen) return;

    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setNotificationOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [notificationOpen, profileOpen]);

  // ==========================================
  // Format Notification Timestamp
  // ==========================================

  const getNotificationDate = (createdAt) => {
    if (!createdAt) return null;

    try {
      let dateString = String(createdAt);

      // Database timestamps created with datetime.utcnow()
      // are naive UTC timestamps. Append Z so JavaScript
      // interprets them as UTC before converting to IST.
      const hasTimezone =
        /([zZ]|[+-]\d{2}:\d{2})$/.test(dateString);

      if (!hasTimezone) {
        dateString += "Z";
      }

      const date = new Date(dateString);

      if (Number.isNaN(date.getTime())) {
        return null;
      }

      return date;
    } catch (error) {
      console.error("Notification date error:", error);
      return null;
    }
  };

  const formatNotificationTime = (createdAt) => {
    // Reference state causes this function to refresh periodically.
    void timeRefresh;

    const date = getNotificationDate(createdAt);

    if (!date) return "Time unavailable";

    const now = new Date();

    const difference = Math.max(
      0,
      Math.floor((now.getTime() - date.getTime()) / 1000)
    );

    if (difference < 60) {
      return "Just now";
    }

    if (difference < 3600) {
      const minutes = Math.floor(difference / 60);
      return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    }

    if (difference < 86400) {
      const hours = Math.floor(difference / 3600);

      if (
        date.toLocaleDateString("en-IN", {
          timeZone: "Asia/Kolkata",
        }) ===
        now.toLocaleDateString("en-IN", {
          timeZone: "Asia/Kolkata",
        })
      ) {
        return `Today, ${date.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })}`;
      }

      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    const notificationDay = date.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    const yesterdayDay = yesterday.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    const todayDay = now.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    const time = date.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    if (notificationDay === todayDay) {
      return `Today, ${time}`;
    }

    if (notificationDay === yesterdayDay) {
      return `Yesterday, ${time}`;
    }

    return (
      date.toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) + `, ${time}`
    );
  };

  // ==========================================
  // Load Latest Profile
  // ==========================================

  const loadProfile = async () => {
    try {
      setProfileLoading(true);

      const data = await getProfile();

      setUser(data);

      setFormData({
        name: data.name || "",
        phone: data.phone || "",
      });
    } catch (err) {
      console.error("Profile Error:", err);
    } finally {
      setProfileLoading(false);
    }
  };

  // ==========================================
  // Open Profile Modal
  // ==========================================

  const openProfile = async () => {
    setProfileOpen(false);
    setProfileModalOpen(true);
    setEditing(false);

    await loadProfile();
  };

  // ==========================================
  // Handle Input
  // ==========================================

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ==========================================
  // Save Profile
  // ==========================================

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

      const updatedUser = await updateProfile({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
      });

      setUser(updatedUser);

      setFormData({
        name: updatedUser.name || "",
        phone: updatedUser.phone || "",
      });

      setEditing(false);

      alert("✅ Profile updated successfully!");
    } catch (err) {
      console.error("Profile Update Error:", err);

      alert(
        err.detail ||
          err.response?.data?.detail ||
          "Failed to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // Cancel Editing
  // ==========================================

  const handleCancelEdit = () => {
    setEditing(false);

    setFormData({
      name: user?.name || "",
      phone: user?.phone || "",
    });
  };

  // ==========================================
  // Logout
  // ==========================================

  
  // ===============================
  // Logout
  // ===============================

  const handleLogout = () => {
    // Clear the saved Donate Food draft
    localStorage.removeItem("redine_donate_food_draft_v1");

    // Clear any other temporary donation form data, if present
    logoutUser();

    // Redirect to login
    window.location.href = "/login";
  };


  // ==========================================
  // User Information
  // ==========================================

  const name = user?.name || "User";
  const role = user?.role || "Guest";

  const initial = name.charAt(0).toUpperCase();

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  // ==========================================
  // Mark Notification as Read
  // ==========================================

  const handleNotificationClick = async (notification) => {
    if (notification.is_read) return;

    try {
      await markAsRead(notification.id);
      await loadNotifications();
    } catch (err) {
      console.error("Mark Notification Read Error:", err);
    }
  };

  // ==========================================
  // Mark All Notifications as Read
  // ==========================================

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      await loadNotifications();
    } catch (err) {
      console.error("Mark All Read Error:", err);
    }
  };

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4 flex items-center justify-between">

        {/* ================================= */}
        {/* LEFT SIDE */}
        {/* ================================= */}

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {title || "Welcome Back 👋"}
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            {subtitle}
          </p>

          <p className="text-xs text-gray-400 mt-1">
            {today}
          </p>
        </div>

        {/* ================================= */}
        {/* RIGHT SIDE */}
        {/* ================================= */}

        <div
          ref={dropdownRef}
          className="flex items-center gap-4"
        >

          {/* ================================= */}
          {/* NOTIFICATIONS */}
          {/* ================================= */}

          <div className="relative">

            <button
              onClick={() => {
                setNotificationOpen((previous) => !previous);
                setProfileOpen(false);
              }}
              className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition"
              title="Notifications"
              aria-label="Notifications"
              aria-expanded={notificationOpen}
            >
              <FaBell className="text-lg text-gray-600" />

              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-[9px] min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center font-bold">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}

            {notificationOpen && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">

                <div className="flex justify-between items-center p-4 border-b">

                  <h2 className="text-base font-bold">
                    Notifications
                  </h2>

                  {notifications.length > 0 && (
                    <button
                      onClick={handleMarkAllAsRead}
                      className="text-sm text-green-700 hover:underline"
                    >
                      Mark All
                    </button>
                  )}

                </div>

                <div className="max-h-96 overflow-y-auto">

                  {notifications.length === 0 ? (
                    <p className="p-5 text-center text-sm text-gray-500">
                      No notifications
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleNotificationClick(n)}
                        className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition ${
                          !n.is_read ? "bg-green-50" : ""
                        }`}
                      >
                        <h4 className="text-sm font-semibold text-gray-800">
                          {n.title}
                        </h4>

                        <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                          {n.message}
                        </p>

                        <p className="text-[11px] text-gray-400 mt-2">
                          {formatNotificationTime(n.created_at)}
                        </p>
                      </div>
                    ))
                  )}

                </div>
              </div>
            )}

          </div>

          {/* ================================= */}
          {/* PROFILE BUTTON */}
          {/* ================================= */}

          <div className="relative">

            <button
              onClick={() => {
                setProfileOpen((previous) => !previous);
                setNotificationOpen(false);
              }}
              className={`flex items-center hover:bg-gray-50 rounded-xl transition ${
                compactProfile
                  ? "gap-2 px-2 py-1"
                  : "gap-2.5 px-2 py-1.5"
              }`}
              aria-expanded={profileOpen}
              aria-label="Profile menu"
            >

              {/* Avatar */}

              <div
                className={`rounded-full bg-green-700 text-white flex items-center justify-center font-bold ${
                  compactProfile
                    ? "w-8 h-8 text-xs"
                    : "w-9 h-9 text-sm"
                }`}
              >
                {initial}
              </div>

              {/* Name + Role */}

              <div className="text-left">
                <h3
                  className={`font-semibold text-gray-800 capitalize ${
                    compactProfile ? "text-xs" : "text-sm"
                  }`}
                >
                  {name}
                </h3>

                <p
                  className={`text-gray-500 capitalize ${
                    compactProfile ? "text-[10px]" : "text-[11px]"
                  }`}
                >
                  {role}
                </p>
              </div>

              <FaChevronDown
                className={`text-gray-400 transition-transform ${
                  compactProfile ? "text-[10px]" : "text-xs"
                } ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />

            </button>

            {/* ================================= */}
            {/* PROFILE DROPDOWN */}
            {/* ================================= */}

            {profileOpen && (
              <div className="absolute right-0 mt-3 w-64 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">

                {/* User Header */}

                <div className="bg-green-50 p-4">

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-full bg-green-700 text-white flex items-center justify-center font-bold text-base">
                      {initial}
                    </div>

                    <div className="min-w-0">

                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {name}
                      </p>

                      <p className="text-xs text-gray-500 capitalize">
                        {role}
                      </p>

                    </div>

                  </div>

                </div>

                {/* Menu */}

                <div className="p-2">

                  <button
                    onClick={openProfile}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition text-left"
                  >
                    <FaUser className="text-green-700" />
                    <span>My Profile</span>
                  </button>

                  <div className="border-t my-2"></div>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-red-50 text-red-600 transition text-left"
                  >
                    <FaSignOutAlt />
                    <span>Logout</span>
                  </button>

                </div>

              </div>
            )}

          </div>

        </div>

      </header>

      {/* ========================================= */}
      {/* PROFILE MODAL */}
      {/* ========================================= */}

      {profileModalOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
          onClick={() => setProfileModalOpen(false)}
        >

          <div
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}

            <div className="bg-green-700 text-white px-6 py-5 flex items-center justify-between">

              <div>
                <h2 className="text-xl font-bold">
                  {editing ? "Edit Profile" : "My Profile"}
                </h2>

                <p className="text-green-100 text-xs mt-1">
                  Manage your ReDine account information
                </p>
              </div>

              <button
                onClick={() => {
                  setProfileModalOpen(false);
                  setEditing(false);
                }}
                className="w-9 h-9 rounded-full hover:bg-green-800 flex items-center justify-center transition"
              >
                <FaTimes />
              </button>

            </div>

            {/* Modal Body */}

            {profileLoading ? (
              <div className="py-16 flex justify-center">
                <p className="text-sm text-green-700 font-semibold">
                  Loading Profile...
                </p>
              </div>
            ) : (
              <div className="p-6">

                {/* Profile Avatar */}

                <div className="flex flex-col items-center mb-6">

                  <div className="w-24 h-24 rounded-full bg-green-700 text-white flex items-center justify-center text-3xl font-bold shadow-lg">
                    {initial}
                  </div>

                  <h3 className="text-xl font-bold text-gray-800 mt-3">
                    {user?.name}
                  </h3>

                  <span className="mt-2 px-4 py-1 rounded-full bg-green-100 text-green-700 text-sm font-semibold capitalize">
                    🟢 {user?.role}
                  </span>

                </div>

                {/* Profile Fields */}

                <div className="grid md:grid-cols-2 gap-4">

                  {/* Name */}

                  <div className="bg-gray-50 p-4 rounded-xl border">

                    <div className="flex items-center gap-2 text-green-700 mb-2">
                      <FaUser />
                      <span className="font-semibold">
                        Full Name
                      </span>
                    </div>

                    {editing ? (
                      <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-700">
                        {user?.name}
                      </p>
                    )}

                  </div>

                  {/* Email */}

                  <div className="bg-gray-50 p-4 rounded-xl border">

                    <div className="flex items-center gap-2 text-green-700 mb-2">
                      <FaEnvelope />
                      <span className="font-semibold">
                        Email
                      </span>
                    </div>

                    <p className="text-sm text-gray-700 break-all">
                      {user?.email}
                    </p>

                  </div>

                  {/* Phone */}

                  <div className="bg-gray-50 p-4 rounded-xl border">

                    <div className="flex items-center gap-2 text-green-700 mb-2">
                      <FaPhone />
                      <span className="font-semibold">
                        Phone
                      </span>
                    </div>

                    {editing ? (
                      <input
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-sm text-gray-700">
                        {user?.phone || "Not Available"}
                      </p>
                    )}

                  </div>

                  {/* Role */}

                  <div className="bg-gray-50 p-4 rounded-xl border">

                    <div className="flex items-center gap-2 text-green-700 mb-2">
                      <FaUserTag />
                      <span className="font-semibold">
                        Role
                      </span>
                    </div>

                    <p className="text-sm text-gray-700 capitalize">
                      {user?.role}
                    </p>

                  </div>

                </div>

                {/* Buttons */}

                <div className="flex justify-center gap-3 mt-7">

                  {!editing ? (
                    <button
                      onClick={() => {
                        setFormData({
                          name: user?.name || "",
                          phone: user?.phone || "",
                        });

                        setEditing(true);
                      }}
                      className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-6 py-2.5 rounded-lg transition"
                    >
                      <FaEdit />
                      Edit Profile
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={handleSave}
                        disabled={loading}
                        className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-6 py-2.5 rounded-lg transition disabled:opacity-60"
                      >
                        <FaSave />

                        {loading ? "Saving..." : "Save Changes"}
                      </button>

                      <button
                        onClick={handleCancelEdit}
                        className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-2.5 rounded-lg transition"
                      >
                        <FaTimes />
                        Cancel
                      </button>
                    </>
                  )}

                </div>

              </div>
            )}

          </div>

        </div>
      )}
    </>
  );
}
