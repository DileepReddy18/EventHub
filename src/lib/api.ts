import axios from "axios";

const BASE_URL = "http://localhost:8080";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach sessionId to requests that require authentication (backend expects it)
api.interceptors.request.use((config) => {
  const sessionId = localStorage.getItem("sessionId");
  const url = config.url ?? "";

  const isAuthRoute =
    url.startsWith("/user/login") ||
    url.startsWith("/user/register") ||
    url.startsWith("/user/reset-password");

  if (!isAuthRoute && sessionId) {
    config.headers.set("sessionId", sessionId);
  }

  return config;
});

// User API
export const loginUser = (data: { emailId: string; password: string }) =>
  api.post("/user/login", data);

export const registerUser = (data: {
  emailId: string;
  address: string;
  phoneNumber: string;
  password: string;
  userRole: string;
}) => api.post("/user/register", data);

export const getUserProfile = (emailId: string) =>
  api.get("/user/profile", { params: { emailId } });

export const updateUserProfile = (data: {
  emailId: string;
  phoneNumber: string;
  address: string;
}) => api.put("/user/update", data);

export const resetPassword = (data: {
  emailId: string;
  password: string;
  newPassword: string;
}) => api.put("/user/reset-password", data);

// Event API
const EVENT_URL = "/event";

export const getAllEvents = async () => {
  const [upcoming, ongoing, completed] = await Promise.all([
    api.get(`${EVENT_URL}/list/status/UPCOMING`),
    api.get(`${EVENT_URL}/list/status/ONGOING`),
    api.get(`${EVENT_URL}/list/status/COMPLETED`),
  ]);

  return {
    data: [...upcoming.data, ...ongoing.data, ...completed.data],
  };
};

export const createEvent = (data: {
  eventName: string;
  description: string;
  city: string;
  address: string;
  maxAllowedRegistrations: string;
  eventStartDate: string;
  eventEndDate: string;
  sessionId: string | null;
  registrationAllowed: boolean;
}) => api.post(`${EVENT_URL}/create`, data);

export const updateEvent = (data: {
  eventId: string;
  eventName: string;
  address: string;
  city: string;
  eventStartDate: string;
  eventEndDate: string;
  maxAllowedRegistrations: string;
  registrationAllowed: boolean;
  sessionId: string | null;
}) => api.put(`${EVENT_URL}/update`, data);

export const deleteEvent = (eventId: string) =>
  api.delete(`${EVENT_URL}/delete/${eventId}`, {
    params: { sessionId: localStorage.getItem("sessionId") },
    //headers: { sessionId: localStorage.getItem("sessionId") || "" },
  });

export const registerEvent = (eventId: string) =>
  api.post(`${EVENT_URL}/register`, {
    eventId,
    sessionId: localStorage.getItem("sessionId"),
  });

export const unregisterEvent = (eventId: string) =>
  api.post(`${EVENT_URL}/unregister`, {
    eventId,
    sessionId: localStorage.getItem("sessionId"),
  });

export const checkInEvent = (payload: {
  eventId: string;
  volunteerEmail: string;
  sessionId: string | null;
}) => api.post(`${EVENT_URL}/checkin`, payload);

export const getEventRegistrations = (eventId: string | number) =>
  api.get(`${EVENT_URL}/${eventId}/registrations`, {
    headers: {
      sessionId: localStorage.getItem("sessionId") || "",
    },
  });

export const getEventParticipants = (eventId: string | number) =>
  api.get(`${EVENT_URL}/${eventId}/participants`, {
    headers: {
      sessionId: localStorage.getItem("sessionId") || "",
    },
  });

export const submitFeedback = (payload: {
  eventId: string;
  emailId: string;
  rating: number;
}) => api.post(`${EVENT_URL}/feedback`, payload);

export default api;
