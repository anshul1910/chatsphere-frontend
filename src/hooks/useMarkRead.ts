import { useEffect, useRef, useState } from "react";
import { messageService } from "../api/services";
import type { ChatMessage } from "../types/message";
import { useAuth } from "./useAuth";

export function useMarkRead(
  roomId: string,
  messages: ChatMessage[],
  enabled: boolean,
) {
  const { user } = useAuth();
  const lastRequested = useRef<string | null>(null);
  const [isVisible, setIsVisible] = useState(
    () => document.visibilityState === "visible",
  );

  useEffect(() => {
    const handleChange = () =>
      setIsVisible(document.visibilityState === "visible");

    document.addEventListener("visibilitychange", handleChange);
    return () => document.removeEventListener("visibilitychange", handleChange);
  }, []);

  useEffect(() => {
    if (!enabled || !isVisible || !user) return;

    const newestUnread = messages
      .filter(
        (m) =>
          m.sender.id !== user.id &&
          !m.readBy.some((receipt) => receipt.userId === user.id),
      )
      .at(-1);

    if (!newestUnread || lastRequested.current === newestUnread.id) return;

    lastRequested.current = newestUnread.id;
    messageService.markRead(roomId).catch(() => {
      lastRequested.current = null;
    });
  }, [roomId, messages, enabled, isVisible, user]);
}
