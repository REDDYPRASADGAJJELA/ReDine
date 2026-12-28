import axios from "axios";

const API = "http://127.0.0.1:8000";

const getToken = () => localStorage.getItem("token");

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`
  }
});

export const getNotifications = async () => {
  const res = await axios.get(
    `${API}/notifications/`,
    authHeader()
  );

  return res.data;
};

export const getUnreadCount = async () => {
  const res = await axios.get(
    `${API}/notifications/unread-count`,
    authHeader()
  );

  return res.data.unread_count;
};

export const markAsRead = async (id) => {
  await axios.put(
    `${API}/notifications/${id}/read`,
    {},
    authHeader()
  );
};

export const markAllAsRead = async () => {
  await axios.put(
    `${API}/notifications/read-all`,
    {},
    authHeader()
  );
};