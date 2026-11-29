import type { PublicUser } from "./user";

export interface Room {
  id: string;
  isGroup: boolean;
  name: string;
  avatar: string;
  members: PublicUser[];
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
