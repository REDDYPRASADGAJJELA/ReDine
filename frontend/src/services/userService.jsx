import api from "./api";

// Get logged-in user's profile
export const getMyProfile = async () => {
  const response = await api.get("/users/me");
  return response.data;
};

// Update profile
export const updateProfile = async (data) => {
  const response = await api.put("/users/me", data);
  return response.data;
};