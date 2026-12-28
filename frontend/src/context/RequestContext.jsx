
import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const RequestContext = createContext();

const API = "http://127.0.0.1:8000";

export function RequestProvider({ children }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const axiosConfig = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Authentication token not found. Please log in again.");
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const fetchMyRequests = async () => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (!token || !user) {
      setRequests([]);
      setLoading(false);
      return;
    }

    let role;

    try {
      role = JSON.parse(user)?.role?.toLowerCase();
    } catch (error) {
      console.error("Failed to read logged-in user:", error);
      setRequests([]);
      setLoading(false);
      return;
    }

    let endpoint;

    if (role === "receiver") {
      endpoint = "/requests/my";
    } else if (role === "donor") {
      endpoint = "/requests/donor";
    } else if (role === "admin") {
      endpoint = "/requests/";
    } else {
      setRequests([]);
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get(
        `${API}${endpoint}`,
        axiosConfig()
      );

      setRequests(res.data);
    } catch (err) {
      console.error(
        "Failed to fetch requests:",
        err.response?.data || err.message || err
      );

      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const addRequest = async (donationId) => {
    try {
      await axios.post(
        `${API}/requests/`,
        {
          donation_id: donationId,
        },
        axiosConfig()
      );

      await fetchMyRequests();

      return true;

    } catch (err) {
      console.error(
        "Failed to submit food request:",
        err.response?.data || err.message || err
      );

      alert(
        err.response?.data?.detail ||
        "Unable to request food."
      );

      return false;
    }
  };

  const approveRequest = async (requestId) => {
    try {
      await axios.put(
        `${API}/requests/${requestId}/approve`,
        {},
        axiosConfig()
      );

      await fetchMyRequests();

    } catch (err) {
      console.error(
        "Failed to approve request:",
        err.response?.data || err.message || err
      );

      alert(
        err.response?.data?.detail ||
        "Failed to approve request."
      );
    }
  };

  const rejectRequest = async (requestId) => {
    try {
      await axios.put(
        `${API}/requests/${requestId}/reject`,
        {},
        axiosConfig()
      );

      await fetchMyRequests();

    } catch (err) {
      console.error(
        "Failed to reject request:",
        err.response?.data || err.message || err
      );

      alert(
        err.response?.data?.detail ||
        "Failed to reject request."
      );
    }
  };

  return (
    <RequestContext.Provider
      value={{
        requests,
        loading,
        fetchMyRequests,
        addRequest,
        approveRequest,
        rejectRequest,
      }}
    >
      {children}
    </RequestContext.Provider>
  );
}

export default RequestProvider;
