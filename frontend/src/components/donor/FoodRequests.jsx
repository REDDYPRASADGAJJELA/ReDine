
import { useEffect, useState } from "react";
import DashboardLayout from "../dashboard/DashboardLayout";
import {
  getDonorRequests,
  approveRequest,
  rejectRequest,
} from "../../services/requestService";

const formatRequestTime = (timestamp) => {
  if (!timestamp) return "Unavailable";

  let value = String(timestamp);

  if (!/([zZ]|[+-]\d{2}:\d{2})$/.test(value)) {
    value += "Z";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const statusStyles = {
  Pending: "bg-yellow-100 text-yellow-700",
  Waiting: "bg-blue-100 text-blue-700",
  Approved: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
  Closed: "bg-gray-100 text-gray-600",
};

export default function FoodRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const fetchRequests = async () => {
    try {
      const data = await getDonorRequests();
      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch Requests Error:", error);
      alert("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (id) => {
    try {
      setProcessingId(id);
      await approveRequest(id);
      alert("🎉 Request Approved Successfully!");
      await fetchRequests();
    } catch (error) {
      console.error(error);
      alert(
        error.detail ||
        error.response?.data?.detail ||
        "Failed to approve request."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id) => {
    try {
      setProcessingId(id);
      await rejectRequest(id);
      alert("Request Rejected Successfully.");
      await fetchRequests();
    } catch (error) {
      console.error(error);
      alert(
        error.detail ||
        error.response?.data?.detail ||
        "Failed to reject request."
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="bg-white rounded-xl shadow p-8 text-center">
          <p className="text-sm text-gray-500">Loading food requests...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-800">
          Food Requests
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage requests received from food receivers.
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center">
          <p className="text-sm text-gray-500">
            No food requests found.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] border-collapse">

              <colgroup>
                <col style={{ width: "13%" }} />
                <col style={{ width: "17%" }} />
                <col style={{ width: "22%" }} />
                <col style={{ width: "12%" }} />
                <col style={{ width: "10%" }} />
                <col style={{ width: "14%" }} />
                <col style={{ width: "12%" }} />
              </colgroup>

              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-3 py-3.5 text-left text-xs font-semibold text-gray-600">
                    Food
                  </th>
                  <th className="px-3 py-3.5 text-left text-xs font-semibold text-gray-600">
                    Receiver
                  </th>
                  <th className="px-3 py-3.5 text-left text-xs font-semibold text-gray-600">
                    Email
                  </th>
                  <th className="px-3 py-3.5 text-left text-xs font-semibold text-gray-600">
                    Phone
                  </th>
                  <th className="px-3 py-3.5 text-center text-xs font-semibold text-gray-600">
                    Status
                  </th>
                  <th className="px-3 py-3.5 text-center text-xs font-semibold text-gray-600">
                    Requested At
                  </th>
                  <th className="px-3 py-3.5 text-center text-xs font-semibold text-gray-600">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <tr
                    key={request.id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-3 py-4 text-sm font-medium text-gray-800 text-left">
                      {request.donation?.food_name || "Unavailable"}
                    </td>

                    <td className="px-3 py-4 text-sm text-gray-700 text-left">
                      {request.receiver?.name || "N/A"}
                    </td>

                    <td className="px-3 py-4 text-sm text-gray-600 text-left">
                      <span className="block truncate" title={request.receiver?.email || ""}>
                        {request.receiver?.email || "N/A"}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-sm text-gray-700 text-left whitespace-nowrap">
                      {request.receiver?.phone || "N/A"}
                    </td>

                    <td className="px-3 py-4 text-center">
                      <span
                        className={`inline-flex min-w-[78px] justify-center rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                          statusStyles[request.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-center text-xs text-gray-600 whitespace-nowrap">
                      {formatRequestTime(request.requested_at)}
                    </td>

                    <td className="px-3 py-4 text-center">
                      {request.status === "Pending" ? (
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleApprove(request.id)}
                            disabled={processingId === request.id}
                            className="rounded-md bg-green-600 px-2.5 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition"
                          >
                            {processingId === request.id ? "Wait..." : "Approve"}
                          </button>

                          <button
                            onClick={() => handleReject(request.id)}
                            disabled={processingId === request.id}
                            className="rounded-md bg-red-600 px-2.5 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50 transition"
                          >
                            {processingId === request.id ? "Wait..." : "Reject"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500">
                          {request.status === "Approved"
                            ? "Approved ✓"
                            : request.status === "Rejected"
                            ? "Rejected"
                            : request.status === "Waiting"
                            ? "Waiting"
                            : "Closed"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
