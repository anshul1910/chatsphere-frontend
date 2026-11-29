import { useCallback, useEffect, useRef, useState } from "react";
import type { TypingPayload } from "../types/socket";
import { useSocket } from "./useSocket";

const EXPIRE_AFTER_MS = 4000;
const RESEND_EVERY_MS = 2000;
const IDLE_STOP_MS = 2000;

export function useTyping(roomId: string) {
  const socket = useSocket();
  const [typingUserIds, setTypingUserIds] = useState<string[]>([]);
  const lastStartSent = useRef(0);
  const idleTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const expiryTimers = new Map<string, number>();

    const remove = (userId: string) => {
      window.clearTimeout(expiryTimers.get(userId));
      expiryTimers.delete(userId);
      setTypingUserIds((prev) => prev.filter((id) => id !== userId));
    };

    const handleStart = (payload: TypingPayload) => {
      if (payload.roomId !== roomId) return;

      window.clearTimeout(expiryTimers.get(payload.userId));
      expiryTimers.set(
        payload.userId,
        window.setTimeout(() => remove(payload.userId), EXPIRE_AFTER_MS),
      );
      setTypingUserIds((prev) =>
        prev.includes(payload.userId) ? prev : [...prev, payload.userId],
      );
    };

    const handleStop = (payload: TypingPayload) => {
      if (payload.roomId === roomId) remove(payload.userId);
    };

    socket.on("typing:start", handleStart);
    socket.on("typing:stop", handleStop);

    return () => {
      socket.off("typing:start", handleStart);
      socket.off("typing:stop", handleStop);
      expiryTimers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [socket, roomId]);

  const stopTyping = useCallback(() => {
    window.clearTimeout(idleTimer.current);
    if (lastStartSent.current === 0) return;

    lastStartSent.current = 0;
    socket.emit("typing:stop", { roomId });
  }, [socket, roomId]);

  const notifyTyping = useCallback(() => {
    const now = Date.now();
    if (now - lastStartSent.current > RESEND_EVERY_MS) {
      lastStartSent.current = now;
      socket.emit("typing:start", { roomId });
    }

    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(stopTyping, IDLE_STOP_MS);
  }, [socket, roomId, stopTyping]);

  useEffect(() => stopTyping, [stopTyping]);

  return { typingUserIds, notifyTyping, stopTyping };
}
