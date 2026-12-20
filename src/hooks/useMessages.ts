import { useCallback, useEffect, useState } from "react";
import { messageService } from "../api/services";
import type { ChatMessage, Message, MessagesResponse } from "../types/message";
import { getErrorMessage } from "../utils/getErrorMessage";
import { useAuth } from "./useAuth";
import { useSocket } from "./useSocket";
import type { ReadPayload } from "../types/socket";

const PAGE_SIZE = 30;

export function useMessages(
  roomId: string,
  onSent?: (message: Message) => void,
) {
  const { user } = useAuth();
  const socket = useSocket();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLatest = useCallback(
    (signal?: AbortSignal) =>
      messageService.listMessages(roomId, { limit: PAGE_SIZE }, signal),
    [roomId],
  );

  const applyLatest = useCallback((res: MessagesResponse) => {
    setMessages(res.messages);
    setHasMore(res.hasMore);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchLatest(controller.signal)
      .then(applyLatest)
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [fetchLatest, applyLatest]);

  // After a dropped connection, catch up on what we missed
  useEffect(() => {
    const handleReconnect = () => {
      fetchLatest()
        .then(applyLatest)
        .catch(() => undefined);
    };
    socket.io.on("reconnect", handleReconnect);
    return () => {
      socket.io.off("reconnect", handleReconnect);
    };
  }, [socket, fetchLatest, applyLatest]);

  useEffect(() => {
    const handleNew = (message: Message) => {
      if (message.roomId !== roomId) return;
      setMessages((prev) =>
        prev.some((m) => m.id === message.id)
          ? prev
          : [...prev, { ...message, clientKey: message.id }],
      );
    };

    socket.on("message:new", handleNew);
    return () => {
      socket.off("message:new", handleNew);
    };
  }, [socket, roomId]);

  useEffect(() => {
    const handleRead = (payload: ReadPayload) => {
      if (payload.roomId !== roomId) return;

      setMessages((prev) =>
        prev.map((m) => {
          if (m.sender.id === payload.userId) return m;
          if (m.id > payload.upToMessageId) return m;
          if (m.readBy.some((r) => r.userId === payload.userId)) return m;

          return {
            ...m,
            readBy: [
              ...m.readBy,
              { userId: payload.userId, readAt: payload.readAt },
            ],
          };
        }),
      );
    };

    socket.on("messages:read", handleRead);
    return () => {
      socket.off("messages:read", handleRead);
    };
  }, [socket, roomId]);

  const loadMore = useCallback(async () => {
    const oldest = messages[0];
    if (!oldest || !hasMore || isLoadingMore) return;

    setIsLoadingMore(true);
    try {
      const res = await messageService.listMessages(roomId, {
        before: oldest.id,
        limit: PAGE_SIZE,
      });
      setMessages((prev) => [...res.messages, ...prev]);
      setHasMore(res.hasMore);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoadingMore(false);
    }
  }, [roomId, messages, hasMore, isLoadingMore]);

  const deliver = useCallback(
    async (tempId: string, content: string) => {
      try {
        const res = await messageService.sendMessage(roomId, content);
        setMessages((prev) => {
          const withoutLiveCopy = prev.filter((m) => m.id !== res.message.id);
          return withoutLiveCopy.map((m) =>
            m.id === tempId ? { ...res.message, clientKey: tempId } : m,
          );
        });
        onSent?.(res.message);
      } catch {
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? { ...m, status: "failed" } : m)),
        );
      }
    },
    [roomId, onSent],
  );

  const send = useCallback(
    (content: string) => {
      if (!user) return Promise.resolve();

      const tempId = `temp-${crypto.randomUUID()}`;
      const optimistic: ChatMessage = {
        id: tempId,
        clientKey: tempId,
        roomId,
        sender: { id: user.id, username: user.username, avatar: user.avatar },
        content,
        readBy: [],
        createdAt: new Date().toISOString(),
        status: "sending",
      };
      setMessages((prev) => [...prev, optimistic]);
      return deliver(tempId, content);
    },
    [roomId, user, deliver],
  );

  const retry = useCallback(
    (tempId: string) => {
      const failed = messages.find((m) => m.id === tempId);
      if (!failed) return Promise.resolve();

      setMessages((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, status: "sending" } : m)),
      );
      return deliver(tempId, failed.content);
    },
    [messages, deliver],
  );

  return {
    messages,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    loadMore,
    send,
    retry,
  };
}
