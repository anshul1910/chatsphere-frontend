import type { PublicUser } from "./user";

export interface Room {
  id: string;
  isGroup: boolean;
  name: string;
  avatar: string;
  members: PublicUser[];
  lastMessage: RoomLastMessage | null;
  unreadCount: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGroupPayload {
  name: string;
  memberIds: string[];
}

export interface RoomResponse {
  success: true;
  room: Room;
}

export interface RoomsResponse {
  success: true;
  rooms: Room[];
}

export interface RoomLastMessage {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
}
