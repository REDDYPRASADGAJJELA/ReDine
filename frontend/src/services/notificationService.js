
import api from "./api";

const getToken = () => localStorage.getItem("token");

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`
  }
});

export const getNotifications = async () => {
  const res = await api.get(
    "/notifications/",
    authHeader()
  );

  return res.data;
};

export const getUnreadCount = async () => {
  const res = await api.get(
    "/notifications/unread-count",
    authHeader()
  );

  return res.data.unread_count;
};

export const markAsRead = async (id) => {
  await api.put(
    `/notifications/${id}/read`,
    {},
    authHeader()
  );
};

export const markAllAsRead = async () => {
  await api.put(
    "/notifications/read-all",
    {},
    authHeader()
  );
};
