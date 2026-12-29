import api from "./api";
import { getToken } from "./AuthService";
const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
  },
});
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(
    "/upload/image",
    formData,
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};
// ===============================
// Add Donation
// ===============================

export const addDonation = async (donationData) => {
  try {
    console.log("ADD DONATION: API request started");

    const response = await api.post(
      "/donations/",
      donationData,
      authHeader()
    );

    console.log("ADD DONATION: API response received", {
      status: response.status,
      data: response.data,
    });

    return response.data;
  } catch (error) {
    console.error("ADD DONATION: API request failed", {
      message: error.message,
      status: error.response?.status,
      response: error.response?.data,
      url: error.config?.url,
    });

    throw error;
  }
};

export const getMyDonations = async () => {
  try {
    console.log("GET MY DONATIONS: API request started");

    const response = await api.get(
      "/donations/my/donations",
      authHeader()
    );

    console.log("GET MY DONATIONS: API response received", {
      status: response.status,
      data: response.data,
    });

    return response.data;
  } catch (error) {
    console.error("GET MY DONATIONS: API request failed", {
      message: error.message,
      status: error.response?.status,
      response: error.response?.data,
      url: error.config?.url,
    });

    throw error;
  }
};

// ===============================
// Get Donation By Id
// ===============================
export const getDonationById = async (id) => {
  try {
    const response = await api.get(
      `/donations/${id}`,
      authHeader()
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ===============================
// Get All Donations
// ===============================
export const getAllDonations = async () => {
  try {
    const response = await api.get("/donations/");

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ===============================
// Update Donation
// ===============================
export const updateDonation = async (id, donationData) => {
  try {
    const response = await api.put(
      `/donations/${id}`,
      donationData,
      authHeader()
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// ===============================
// Delete Donation
// ===============================
export const deleteDonation = async (id) => {
  try {
    const response = await api.delete(
      `/donations/${id}`,
      authHeader()
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};