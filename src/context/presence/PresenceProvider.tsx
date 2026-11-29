import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSocket } from "../../hooks/useSocket";
import { PresenceContext, type PresenceContextValue } from "./PresenceContext";

export function PresenceProvider({ children }: { children: ReactNode }) {
  const socket = useSocket();
  const [onlineIds, setOnlineIds] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    const handleSnapshot = ({ onlineUserIds }: { onlineUserIds: string[] }) => {
      setOnlineIds(new Set(onlineUserIds));
    };

    const handleUpdate = ({
      userId,
      online,
    }: {
      userId: string;
      online: boolean;
    }) => {
      setOnlineIds((prev) => {
        if (prev.has(userId) === online) return prev;
        const next = new Set(prev);
        if (online) next.add(userId);
        else next.delete(userId);
        return next;
      });
    };

    const handleDisconnect = () => setOnlineIds(new Set());

    socket.on("presence:snapshot", handleSnapshot);
    socket.on("presence:update", handleUpdate);
    socket.on("disconnect", handleDisconnect);

    return () => {
      socket.off("presence:snapshot", handleSnapshot);
      socket.off("presence:update", handleUpdate);
      socket.off("disconnect", handleDisconnect);
    };
  }, [socket]);

  const value = useMemo<PresenceContextValue>(
    () => ({ isOnline: (userId) => onlineIds.has(userId) }),
    [onlineIds],
  );

  return (
    <PresenceContext.Provider value={value}>
      {children}
    </PresenceContext.Provider>
  );
}
