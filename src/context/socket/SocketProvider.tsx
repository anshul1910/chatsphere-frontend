import { useEffect, useState, type ReactNode } from "react";
import { createSocket } from "../../api/core/socket";
import { SocketContext } from "./SocketContext";

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket] = useState(createSocket);

  useEffect(() => {
    socket.connect();
    return () => {
      socket.disconnect();
    };
  }, [socket]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}
