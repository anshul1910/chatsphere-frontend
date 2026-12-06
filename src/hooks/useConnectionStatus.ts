import { useEffect, useState } from "react";
import { useSocket } from "./useSocket";

export function useConnectionLost(): boolean {
  const socket = useSocket();
  const [lost, setLost] = useState(false);

  useEffect(() => {
    const handleDisconnect = () => setLost(true);
    const handleConnect = () => setLost(false);

    socket.on("disconnect", handleDisconnect);
    socket.on("connect", handleConnect);

    return () => {
      socket.off("disconnect", handleDisconnect);
      socket.off("connect", handleConnect);
    };
  }, [socket]);

  return lost;
}
