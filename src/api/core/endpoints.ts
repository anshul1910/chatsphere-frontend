export const API_ENDPOINTS = {
  HEALTH: "/health",
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    ME: "/auth/me",
  },
  USERS: {
    SEARCH: "/users/search",
    ME: "/users/me",
    AVATAR: "users/me/avatar",
    BY_ID: (id: string) => `/users/${encodeURIComponent(id)}`,
  },
  ROOMS: {
    LIST: "/rooms",
    DM: "/rooms/dm",
    GROUP: "/rooms/group",
    BY_ID: (id: string) => `/rooms/${encodeURIComponent(id)}`,
  },
  MESSAGES: {
    BY_ROOM: (roomId: string) =>
      `/rooms/${encodeURIComponent(roomId)}/messages`,
    READ: (roomId: string) =>
      `/rooms/${encodeURIComponent(roomId)}/messages/read`,
  },
} as const;
