
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getFeed = async () => {
  const response = await api.get("/feed");
  return response.data;
};

export const submitSwipe = async (toUserId, action) => {
  const response = await api.post("/swipe", {
    toUserId: Number(toUserId),
    action,
  });

  return response.data;
};

export const getMatches = async () => {
  const response = await api.get("/matches");
  return response.data;
};

export default api;
