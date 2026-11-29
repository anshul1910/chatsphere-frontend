import type { Message } from "./message";
import type { Room } from "./room";

export interface ServerToClientEvents {
  "message:new": (message: Message) => void;
  "room:new": (room: Room) => void;
}

export type ClientToServerEvents = Record<never, never>;
