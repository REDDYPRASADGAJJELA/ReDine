
import { useEffect, useMemo, useState } from "react";
import ReceiverLayout from "./ReceiverLayout";
import { getMyRequests } from "../../services/requestService";

const BACKEND_URL = "http://127.0.0.1:8000";
const REDINE_LOGO = `${import.meta.env.BASE_URL}redine-logo.webp`;

const formatDateTime = (dateTime) => {
  if (!dateTime) return "Not Provided";

  return new Date(dateTime).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const getStatusStyle = (status) => {
  switch ((status || "").toLowerCase()) {
    case "approved":
      return {
        badge: "bg-green-50 text-green-700",
        dot: "bg-green-500",
        message:
          "Your request has been approved. Please collect the food before the expiry time.",
      };

    case "rejected":
      return {
        badge: "bg-red-50 text-red-700",
        dot: "bg-red-500",
        message:
          "This donation has been assigned to another receiver.",
      };

    case "pending":
      return {
        badge: "bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
        message:
          "Your request has been sent to the donor and is waiting for approval.",
      };

    case "closed":
      return {
        badge: "bg-gray-100 text-gray-600",
        dot: "bg-gray-500",
        message: "This request is closed.",
      };

    default:
      return {
        badge: "bg-blue-50 text-blue-700",
        dot: "bg-blue-500",
        message: "Request status updated.",
      };
  }
};

const filters = [
  { label: "All Requests", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Closed", value: "closed" },
];

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [printingRequest, setPrintingRequest] = useState(null);

  useEffect(() => {
    loadRequests();
  }, []);

  useEffect(() => {
    if (!printingRequest) return;

    const printTimer = window.setTimeout(async () => {
      // Wait for the public logo asset before opening the print dialog.
      const logoPreload = new Image();
      logoPreload.src = REDINE_LOGO;

      if (!logoPreload.complete) {
        await new Promise((resolve) => {
          logoPreload.onload = resolve;
          logoPreload.onerror = resolve;
        });
      }

      window.print();
    }, 300);
    const handleAfterPrint = () => setPrintingRequest(null);

    window.addEventListener("afterprint", handleAfterPrint);

    return () => {
      window.clearTimeout(printTimer);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [printingRequest]);

  const loadRequests = async () => {
    try {
      const data = await getMyRequests();
      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      alert("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  // Latest requests first
  const sortedRequests = useMemo(() => {
    return [...requests].sort((a, b) => {
      const dateA = new Date(a.requested_at || 0).getTime();
      const dateB = new Date(b.requested_at || 0).getTime();

      return (
        (Number.isNaN(dateB) ? 0 : dateB) -
        (Number.isNaN(dateA) ? 0 : dateA)
      );
    });
  }, [requests]);

  // Filter requests
  const filteredRequests = useMemo(() => {
    if (activeFilter === "all") return sortedRequests;

    return sortedRequests.filter(
      (request) =>
        (request.status || "").toLowerCase() === activeFilter
    );
  }, [sortedRequests, activeFilter]);

  const getCount = (status) => {
    if (status === "all") return requests.length;

    return requests.filter(
      (request) =>
        (request.status || "").toLowerCase() === status
    ).length;
  };

  if (loading) {
    return (
      <ReceiverLayout>
        <div className="flex justify-center items-center py-20">
          <p className="text-green-700 font-semibold text-base">
            Loading your requests...
          </p>
        </div>
      </ReceiverLayout>
    );
  }

  return (
    <ReceiverLayout>
      <div className="w-full max-w-7xl mx-auto pb-6">

        {/* Filters */}
        <div className="mb-5">
          <div className="flex justify-between items-center mb-2 gap-2">
            <h2 className="text-xl font-bold text-gray-900">
              Request History
            </h2>

            <span className="text-sm text-gray-600">
              {filteredRequests.length} results
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {filters.map((filter) => {
              const isActive = activeFilter === filter.value;

              return (
                <button
                  key={filter.value}
                  onClick={() => setActiveFilter(filter.value)}
                  className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition ${
                    isActive
                      ? "bg-green-700 text-white"
                      : "bg-white text-gray-600 border border-gray-200 hover:bg-green-50"
                  }`}
                >
                  {filter.label}
                  <span className="ml-2">
                    {getCount(filter.value)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Request cards */}
        {filteredRequests.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
            <div className="text-4xl mb-3">🍽️</div>

            <h3 className="text-lg font-bold text-gray-800">
              No requests found
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              {activeFilter === "all"
                ? "You haven't requested any food yet."
                : `You don't have any ${activeFilter} requests.`}
            </p>

            {activeFilter !== "all" && (
              <button
                onClick={() => setActiveFilter("all")}
                className="mt-3 text-sm font-semibold text-green-700 hover:underline"
              >
                View all requests
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRequests.map((request) => {
              const donation = request.donation;
              const status = getStatusStyle(request.status);

              const imageUrl = donation?.image
                ? donation.image.startsWith("http")
                  ? donation.image
                  : `${BACKEND_URL}${donation.image}`
                : "https://via.placeholder.com/400x250?text=No+Image";

              return (
                <article
                  key={request.id}
                  className="w-full min-w-0 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"
                >
                  <div className="p-4 sm:p-5">

                    {/* Food information */}
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">

                      {/* Food image */}
                      <div className="w-full sm:w-36 h-32 shrink-0 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden">
                        <img
                          src={imageUrl}
                          alt={donation?.food_name || "Food donation"}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Food name and status */}
                      <div className="flex-1 min-w-0">

                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-xl font-bold text-gray-900 break-words [overflow-wrap:anywhere]">
                              {donation?.food_name || "Food Donation"}
                            </h3>

                            <p className="text-sm text-gray-700 mt-1">
                              {donation?.category || "Food"}
                              {" · "}
                              {donation?.serves || "—"} people served
                            </p>
                          </div>

                          <span
                            className={`inline-flex self-start items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold shrink-0 whitespace-nowrap ${status.badge}`} 
                          >
                            <span className={`w-2 h-2 rounded-full ${status.dot}`} />
                            {request.status}
                          </span>
                        </div>

                        <p className="text-sm text-gray-600 mt-3">
                          <strong className="text-gray-700">
                            Request Date:
                          </strong>{" "}
                          {formatDateTime(request.requested_at)}
                        </p>

                      </div>
                    </div>

                    {/* Request and donor details */}
                    <div className="border-t border-gray-200 mt-4 pt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                        {/* Food collection details */}
                        <section className="min-w-0">
                          <h4 className="text-base font-bold text-gray-900 mb-4">
                            Food Collection Details
                          </h4>

                          <div className="space-y-3">
                            <div className="grid grid-cols-[minmax(7.5rem,9.5rem)_auto_minmax(0,1fr)] items-start gap-x-2">
                              <p className="text-sm text-gray-600">Pickup Location</p>
                              <span className="text-sm text-gray-500">-</span>
                              <p className="min-w-0 text-sm font-semibold text-gray-900 break-words [overflow-wrap:anywhere]">
                                {donation?.address || "Not Provided"}
                              </p>
                            </div>

                            <div className="grid grid-cols-[minmax(7.5rem,9.5rem)_auto_minmax(0,1fr)] items-start gap-x-2">
                              <p className="text-sm text-gray-600">Food Expiry Time</p>
                              <span className="text-sm text-gray-500">-</span>
                              <p className="min-w-0 text-sm font-semibold text-gray-900 break-words">
                                {formatDateTime(donation?.expiry_time)}
                              </p>
                            </div>

                            <div className="grid grid-cols-[minmax(7.5rem,9.5rem)_auto_minmax(0,1fr)] items-start gap-x-2">
                              <p className="text-sm text-gray-600">Food Prepared Time</p>
                              <span className="text-sm text-gray-500">-</span>
                              <p className="min-w-0 text-sm font-semibold text-gray-900 break-words">
                                {formatDateTime(donation?.cooked_time)}
                              </p>
                            </div>
                          </div>
                        </section>

                        {/* Donor contact details */}
                        <section className="min-w-0 md:border-l md:border-gray-200 md:pl-7">
                          <h4 className="text-base font-bold text-gray-900 mb-4">
                            Donor Contact Details
                          </h4>

                          <div className="space-y-3">
                            <div className="grid grid-cols-[minmax(7.5rem,9.5rem)_auto_minmax(0,1fr)] items-start gap-x-2">
                              <p className="text-sm text-gray-600">Donor Name</p>
                              <span className="text-sm text-gray-500">-</span>
                              <p className="min-w-0 text-sm font-semibold text-gray-900 break-words [overflow-wrap:anywhere]">
                                {request.donor?.name || "Not Provided"}
                              </p>
                            </div>

                            <div className="grid grid-cols-[minmax(7.5rem,9.5rem)_auto_minmax(0,1fr)] items-start gap-x-2">
                              <p className="text-sm text-gray-600">Phone Number</p>
                              <span className="text-sm text-gray-500">-</span>
                              <p className="min-w-0 text-sm font-semibold text-gray-900 break-words [overflow-wrap:anywhere]">
                                {request.donor?.phone || "Not Provided"}
                              </p>
                            </div>

                            <div className="grid grid-cols-[minmax(7.5rem,9.5rem)_auto_minmax(0,1fr)] items-start gap-x-2">
                              <p className="text-sm text-gray-600">Email Address</p>
                              <span className="text-sm text-gray-500">-</span>
                              <p className="min-w-0 text-sm font-semibold text-gray-900 break-all">
                                {request.donor?.email || "Not Provided"}
                              </p>
                            </div>
                          </div>
                        </section>
                      </div>
                    </div>

                    {/* Status message */}
                    <div className="border-t border-gray-200 mt-4 pt-4">
                      <div className="flex items-start gap-3">
                        <span
                          className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${status.dot}`}
                        />

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900">
                            {request.status === "Approved"
                              ? "Congratulations! Your request is approved."
                              : request.status === "Rejected"
                              ? "Your request was rejected."
                              : request.status === "Pending"
                              ? "Waiting for donor approval."
                              : request.status}
                          </p>

                          <p className="text-sm text-gray-700 mt-1 leading-relaxed">
                            {status.message}
                          </p>
                        </div>
                      </div>

                      {String(request.status || "").toLowerCase() === "approved" && (
                        <div className="flex justify-end mt-3">
                          <button
                            type="button"
                            onClick={() => setPrintingRequest(request)}
                            className="inline-flex items-center justify-center rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2"
                          >
                            Print Request
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                </article>
              );
            })}
          </div>
        )}

      </div>

      {printingRequest && (
        <div className="request-print-sheet" aria-hidden="true">
          <div className="request-print-watermark" style={{ backgroundImage: `url(${REDINE_LOGO})` }} />
          <div className="request-print-content">
            <header className="request-print-header">
              <h1>ReDine</h1>
              <p>Share Food, Share Hope</p>
            </header>

            <div className="request-print-title">
              <h2>Food Collection Request</h2>
              <span>APPROVED</span>
            </div>

            <section className="request-print-section">
              <h3>Food Details</h3>
              <div className="request-print-row"><strong>Food Name</strong><span>{printingRequest.donation?.food_name || "Food Donation"}</span></div>
              <div className="request-print-row"><strong>Category</strong><span>{printingRequest.donation?.category || "Food"}</span></div>
              <div className="request-print-row"><strong>Servings</strong><span>{printingRequest.donation?.serves || "—"} people</span></div>
              <div className="request-print-row"><strong>Request Date</strong><span>{formatDateTime(printingRequest.requested_at)}</span></div>
            </section>

            <section className="request-print-section">
              <h3>Food Collection Details</h3>
              <div className="request-print-row"><strong>Pickup Location</strong><span>{printingRequest.donation?.address || "Not Provided"}</span></div>
              <div className="request-print-row"><strong>Food Prepared Time</strong><span>{formatDateTime(printingRequest.donation?.cooked_time)}</span></div>
              <div className="request-print-row"><strong>Food Expiry Time</strong><span>{formatDateTime(printingRequest.donation?.expiry_time)}</span></div>
            </section>

            <section className="request-print-section">
              <h3>Donor Contact Details</h3>
              <div className="request-print-row"><strong>Donor Name</strong><span>{printingRequest.donor?.name || "Not Provided"}</span></div>
              <div className="request-print-row"><strong>Phone Number</strong><span>{printingRequest.donor?.phone || "Not Provided"}</span></div>
              <div className="request-print-row"><strong>Email Address</strong><span>{printingRequest.donor?.email || "Not Provided"}</span></div>
            </section>

            <footer className="request-print-footer">
              Please collect the food before the expiry time. Thank you for being part of ReDine.
            </footer>
          </div>
        </div>
      )}

      <style>{`
        .request-print-sheet { display: none; }

        @media print {
          @page { size: A4; margin: 14mm; }
          body * { visibility: hidden !important; }
          .request-print-sheet,
          .request-print-sheet * { visibility: visible !important; }
          .request-print-sheet {
            display: block !important;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            min-height: 100%;
            color: #17211b;
            background: #fff;
            font-family: Arial, sans-serif;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .request-print-watermark {
            position: fixed;
            inset: 18% 12%;
            background-position: center center;
            background-size: contain;
            background-repeat: no-repeat;
            opacity: 0.055;
            z-index: 0;
          }
          .request-print-content { position: relative; z-index: 1; }
          .request-print-header {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding-bottom: 18px;
            text-align: center;
          }
          .request-print-header h1 {
            margin: 0;
            color: #166534;
            font-size: 27px;
            line-height: 1.2;
            font-weight: 700;
          }
          .request-print-header p {
            margin: 3px 0 0;
            color: #647067;
            font-size: 11px;
            line-height: 1.3;
          }
          .request-print-title {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin: 24px 0 18px;
          }
          .request-print-title h2 { margin: 0; font-size: 19px; }
          .request-print-title span {
            border: 1px solid #16803c;
            border-radius: 20px;
            padding: 5px 12px;
            color: #166534;
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.06em;
          }
          .request-print-section {
            margin: 0 0 17px;
            padding: 13px 15px;
            border: 1px solid #dce5de;
            border-radius: 8px;
            break-inside: avoid;
          }
          .request-print-section h3 {
            margin: 0 0 10px;
            color: #166534;
            font-size: 13px;
          }
          .request-print-row {
            display: grid;
            grid-template-columns: 170px minmax(0, 1fr);
            gap: 5px;
            padding: 6px 0;
            border-top: 1px solid #edf1ed;
            font-size: 11px;
            line-height: 1.5;
            overflow-wrap: anywhere;
          }
          .request-print-row strong::after { content: " -"; }
          .request-print-footer {
            margin-top: 26px;
            padding-top: 12px;
            border-top: 1px solid #dce5de;
            color: #647067;
            text-align: center;
            font-size: 10px;
          }
        }
      `}</style>
    </ReceiverLayout>
  );
}
