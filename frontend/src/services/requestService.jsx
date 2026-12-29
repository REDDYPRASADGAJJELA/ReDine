import api from "./api";
import { getToken } from "./AuthService";

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
  },
});

// Receiver requests food
export const requestFood = async (donationId) => {
  const response = await api.post(
    "/requests/",
    { donation_id: donationId },
    authHeader()
  );

  return response.data;
};

// Receiver views own requests
export const getMyRequests = async () => {
  const response = await api.get(
    "/requests/my",
    authHeader()
  );

  return response.data;
};

// Donor views requests
export const getDonorRequests = async () => {
  const response = await api.get(
    "/requests/donor",
    authHeader()
  );

  return response.data;
};

// Approve request
export const approveRequest = async (requestId) => {
  const response = await api.put(
    `/requests/${requestId}/approve`,
    {},
    authHeader()
  );

  return response.data;
};

// Reject request
export const rejectRequest = async (requestId) => {
  const response = await api.put(
    `/requests/${requestId}/reject`,
    {},
    authHeader()
  );

  return response.data;
};