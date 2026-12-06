import { useLayoutEffect, useRef } from "react";
import { useAuth } from "../../hooks/useAuth";
import type { ChatMessage } from "../../types/message";
import { Button } from "../common/Button";
import { MessageBubble, type ReadState } from "./MessageBubble";

interface MessageListProps {
  messages: ChatMessage[];
  memberIds: string[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  isGroup: boolean;
  onLoadMore: () => void;
  onRetry: (id: string) => void;
}

const keyOf = (message: ChatMessage) => message.clientKey ?? message.id;

function readStateOf(
  message: ChatMessage,
  otherMemberIds: string[],
): ReadState {
  const readers = otherMemberIds.filter((id) =>
    message.readBy.some((receipt) => receipt.userId === id),
  ).length;

  if (readers === 0) return "sent";
  return readers === otherMemberIds.length ? "read" : "partial";
}

export function MessageList({
  messages,
  memberIds,
  isLoading,
  isLoadingMore,
  hasMore,
  error,
  isGroup,
  onLoadMore,
  onRetry,
}: MessageListProps) {
  const { user } = useAuth();
  const otherMemberIds = memberIds.filter((id) => id !== user?.id);
  const containerRef = useRef<HTMLDivElement>(null);
  const prevFirstKey = useRef<string | null>(null);
  const prevLastKey = useRef<string | null>(null);
  const prevScrollHeight = useRef(0);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const first = messages[0] ? keyOf(messages[0]) : null;
    const last = messages.at(-1) ? keyOf(messages.at(-1)!) : null;

    if (
      prevFirstKey.current !== null &&
      first !== prevFirstKey.current &&
      last === prevLastKey.current
    ) {
      el.scrollTop += el.scrollHeight - prevScrollHeight.current;
    } else if (last !== prevLastKey.current) {
      const lastMessage = messages.at(-1);
      const isMine = lastMessage?.sender.id === user?.id;
      const distanceFromBottom =
        prevScrollHeight.current - el.scrollTop - el.clientHeight;
      const isFirstLoad = prevLastKey.current === null;

      if (isFirstLoad || isMine || distanceFromBottom < 150) {
        el.scrollTo({
          top: el.scrollHeight,
          behavior: isFirstLoad ? "instant" : "smooth",
        });
      }
    }

    prevFirstKey.current = first;
    prevLastKey.current = last;
    prevScrollHeight.current = el.scrollHeight;
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 md:px-6 md:py-5"
    >
      {isLoading && (
        <div className="flex flex-col gap-3" aria-busy="true">
          <div className="h-11 w-2/5 animate-pulse rounded-xl bg-hover" />
          <div className="ml-auto h-11 w-1/3 animate-pulse rounded-xl bg-hover" />
          <div className="h-11 w-1/2 animate-pulse rounded-xl bg-hover" />
        </div>
      )}

      {error && (
        <p role="alert" className="text-center text-sm text-danger">
          {error}
        </p>
      )}

      {!isLoading && !error && messages.length === 0 && (
        <p className="m-auto text-center text-fg-3">
          No messages yet. Say hello!
        </p>
      )}

      {hasMore && (
        <div className="flex justify-center">
          <Button
            variant="link"
            isLoading={isLoadingMore}
            onClick={onLoadMore}
          >
            Load older messages
          </Button>
        </div>
      )}

      {messages.map((message, index) => {
        const isOwn = message.sender.id === user?.id;
        const previous = messages[index - 1];
        const showSender =
          isGroup && !isOwn && previous?.sender.id !== message.sender.id;

        return (
          <MessageBubble
            key={keyOf(message)}
            message={message}
            isOwn={isOwn}
            showSender={showSender}
            readState={
              isOwn && !message.status
                ? readStateOf(message, otherMemberIds)
                : undefined
            }
            onRetry={onRetry}
          />
        );
      })}
    </div>
  );
}
