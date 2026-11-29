import type { Message } from "./message";
import type { Room } from "./room";

export interface TypingPayload {
  roomId: string;
  userId: string;
}

export interface ServerToClientEvents {
  "message:new": (message: Message) => void;
  "room:new": (room: Room) => void;
  "typing:start": (payload: TypingPayload) => void;
  "typing:stop": (payload: TypingPayload) => void;
  "presence:snapshot": (payload: { onlineUserIds: string[] }) => void;
  "presence:update": (payload: { userId: string; online: boolean }) => void;
}

export interface ClientToServerEvents {
  "typing:start": (payload: { roomId: string }) => void;
  "typing:stop": (payload: { roomId: string }) => void;
}
