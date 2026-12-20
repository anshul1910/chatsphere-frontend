import { Fragment, useLayoutEffect, useRef } from "react";
import { useAuth } from "../../hooks/useAuth";
import type { ChatMessage } from "../../types/message";
import { Button } from "../common/Button";
import { formatDayLabel, isSameDay } from "../../utils/formatTime";
import {
  MessageBubble,
  type BubblePosition,
  type ReadState,
} from "./MessageBubble";

interface MessageListProps {
  messages: ChatMessage[];
  memberIds: string[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  isGroup: boolean;
  roomName: string;
  onLoadMore: () => void;
  onRetry: (id: string) => void;
}

const keyOf = (message: ChatMessage) => message.clientKey ?? message.id;

const GROUP_GAP_MS = 5 * 60 * 1000;

/** Two messages share a run when the same person sent them within 5 minutes on the same day */
function sameRun(a: ChatMessage | undefined, b: ChatMessage | undefined) {
  if (!a || !b) return false;
  return (
    a.sender.id === b.sender.id &&
    isSameDay(a.createdAt, b.createdAt) &&
    Math.abs(new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) <
      GROUP_GAP_MS
  );
}

function positionOf(
  previous: ChatMessage | undefined,
  current: ChatMessage,
  next: ChatMessage | undefined,
): BubblePosition {
  const joinsPrevious = sameRun(previous, current);
  const joinsNext = sameRun(current, next);
  if (joinsPrevious && joinsNext) return "middle";
  if (joinsPrevious) return "last";
  if (joinsNext) return "first";
  return "single";
}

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
  roomName,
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
  }, [messages, user?.id]);

  return (
    <div
      ref={containerRef}
      className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 md:px-6 md:py-5"
    >
      {isLoading && (
        <div className="flex flex-col gap-3" aria-busy="true">
          <div className="h-11 w-2/5 animate-pulse rounded-bubble bg-hover" />
          <div className="ml-auto h-11 w-1/3 animate-pulse rounded-bubble bg-hover" />
          <div className="h-11 w-1/2 animate-pulse rounded-bubble bg-hover" />
        </div>
      )}

      {error && (
        <p role="alert" className="text-center text-sm text-danger">
          {error}
        </p>
      )}

      {!isLoading && !error && messages.length === 0 && (
        <div className="m-auto max-w-xs text-center">
          <h3 className="font-serif text-[28px] leading-tight text-fg">
            Say hello to {roomName}
          </h3>
          <p className="mt-2 text-[15px] text-fg-2">
            Messages you send here arrive instantly.
          </p>
        </div>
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
        const next = messages[index + 1];
        const position = positionOf(previous, message, next);
        const endsRun = position === "single" || position === "last";
        const startsRun = position === "single" || position === "first";
        const newDay =
          !previous || !isSameDay(previous.createdAt, message.createdAt);

        return (
          <Fragment key={keyOf(message)}>
            {newDay && (
              <div className="my-3 flex justify-center first:mt-0">
                <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-fg-3">
                  {formatDayLabel(message.createdAt)}
                </span>
              </div>
            )}
            <MessageBubble
              message={message}
              isOwn={isOwn}
              position={position}
              showSender={isGroup && !isOwn && startsRun}
              showMeta={endsRun}
              readState={
                isOwn && !message.status
                  ? readStateOf(message, otherMemberIds)
                  : undefined
              }
              onRetry={onRetry}
            />
          </Fragment>
        );
      })}
    </div>
  );
}
