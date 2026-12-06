import type { ChatMessage } from "../../types/message";
import { CheckCheckIcon, CheckIcon } from "../common/icons";

export type ReadState = "sent" | "partial" | "read";

interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  showSender: boolean;
  readState?: ReadState;
  onRetry: (id: string) => void;
}

function ReadStatus({ state }: { state: ReadState }) {
  const label =
    state === "read" ? "Read" : state === "partial" ? "Read by some" : "Sent";

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={`transition-colors duration-300 ${
        state === "read" ? "text-accent" : ""
      }`}
    >
      {state === "sent" ? (
        <CheckIcon width={14} height={14} />
      ) : (
        <CheckCheckIcon width={14} height={14} />
      )}
    </span>
  );
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessageBubble({
  message,
  isOwn,
  showSender,
  readState,
  onRetry,
}: MessageBubbleProps) {
  const isSending = message.status === "sending";
  const isFailed = message.status === "failed";

  return (
    <div
      className={`flex flex-col ${isOwn ? "items-end" : "items-start"} ${
        message.clientKey ? "animate-message-in" : ""
      }`}
    >
      {showSender && (
        <span className="px-1 pb-1 text-xs font-semibold text-accent">
          {message.sender.username}
        </span>
      )}

      <div
        className={`max-w-4/5 text-[15px] leading-5.5 wrap-break-word whitespace-pre-wrap transition-opacity duration-200 ${
          isOwn ? "bubble-out" : "bubble-in text-fg"
        } ${isSending ? "opacity-60" : ""}`}
      >
        {message.content}
      </div>

      <div className="mt-1 flex items-center gap-1.5 px-1 text-xs text-fg-3">
        {isFailed ? (
          <>
            <span className="text-danger">Not sent</span>
            <button
              type="button"
              onClick={() => onRetry(message.id)}
              className="cursor-pointer font-semibold text-accent hover:underline"
            >
              Retry
            </button>
          </>
        ) : isSending ? (
          <span>Sending…</span>
        ) : (
          <>
            <time dateTime={message.createdAt}>
              {formatTime(message.createdAt)}
            </time>
            {readState && <ReadStatus state={readState} />}
          </>
        )}
      </div>
    </div>
  );
}
