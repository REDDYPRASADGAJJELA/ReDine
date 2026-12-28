import { Routes, Route } from "react-router-dom";

// ================= Public Pages =================
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import NotFound from "./pages/NotFound";

// ================= Protected Route =================
import ProtectedRoute from "./components/ProtectedRoute";

// ================= Donor Components =================
import DonorDashboard from "./components/donor/Dashboard";
import DonateFood from "./components/donor/DonateFood";
import MyDonations from "./components/donor/MyDonations";
import FoodRequests from "./components/donor/FoodRequests";
import EditDonation from "./components/donor/EditDonation";

// ================= Receiver Components =================
import ReceiverDashboard from "./components/receiver/ReceiverDashboard";
import AvailableFood from "./components/receiver/AvailableFood";
import MyRequests from "./components/receiver/MyRequests";
import FoodDetails from "./components/receiver/FoodDetails";

function App() {
  return (
    <Routes>

      {/* ================= Public Pages ================= */}

      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* ================= Donor Module ================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRole="donor">
            <DonorDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/donate"
        element={
          <ProtectedRoute allowedRole="donor">
            <DonateFood />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-donations"
        element={
          <ProtectedRoute allowedRole="donor">
            <MyDonations />
          </ProtectedRoute>
        }
      />

      <Route
        path="/food-requests"
        element={
          <ProtectedRoute allowedRole="donor">
            <FoodRequests />
          </ProtectedRoute>
        }
      />

      <Route
        path="/edit-donation/:id"
        element={
          <ProtectedRoute allowedRole="donor">
            <EditDonation />
          </ProtectedRoute>
        }
      />

      {/* ================= Receiver Module ================= */}

      <Route
        path="/receiver-dashboard"
        element={
          <ProtectedRoute allowedRole="receiver">
            <ReceiverDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/available-food"
        element={
          <ProtectedRoute allowedRole="receiver">
            <AvailableFood />
          </ProtectedRoute>
        }
      />

      <Route
        path="/food-details/:id"
        element={
          <ProtectedRoute allowedRole="receiver">
            <FoodDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-requests"
        element={
          <ProtectedRoute allowedRole="receiver">
            <MyRequests />
          </ProtectedRoute>
        }
      />

      {/* ================= 404 ================= */}

      <Route path="*" element={<NotFound />} />

    </Routes>
  );
}

export default App;