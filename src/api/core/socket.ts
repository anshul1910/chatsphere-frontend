import { io, type Socket } from "socket.io-client";
import { tokenStorage } from "../../utils/tokenStorage";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../../types/socket";

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const SOCKET_URL = new URL(import.meta.env.VITE_API_URL).origin;

export function createSocket(): AppSocket {
  return io(SOCKET_URL, {
    autoConnect: false,
    auth: (callback) => callback({ token: tokenStorage.get() }),
  });
}
