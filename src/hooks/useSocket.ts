import { useContext } from "react";
import type { AppSocket } from "../api/core/socket";
import { SocketContext } from "../context/socket";

export function useSocket(): AppSocket {
  const socket = useContext(SocketContext);

  if (!socket) {
    throw new Error("useSocket must be used within a SocketProvider");
  }

  return socket;
}
