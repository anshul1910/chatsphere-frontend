import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "../../types/message";
import { formatClock } from "../../utils/formatTime";
import { CheckCheckIcon, CheckIcon, CopyIcon } from "../common/icons";

export type ReadState = "sent" | "partial" | "read";
/** Where the bubble sits inside a run of messages from one sender */
export type BubblePosition = "single" | "first" | "middle" | "last";

interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  position: BubblePosition;
  /** Name above the first bubble of a run (group chats, other people only) */
  showSender: boolean;
  /** Time and read status under the last bubble of a run */
  showMeta: boolean;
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

// Corners on the sender's side tighten inside a run, so runs read as one block
const ownCorners: Record<BubblePosition, string> = {
  single: "rounded-bubble rounded-br-[6px]",
  first: "rounded-bubble rounded-br-[6px]",
  middle: "rounded-bubble rounded-r-[6px]",
  last: "rounded-bubble rounded-r-[6px]",
};
const otherCorners: Record<BubblePosition, string> = {
  single: "rounded-bubble rounded-bl-[6px]",
  first: "rounded-bubble rounded-bl-[6px]",
  middle: "rounded-bubble rounded-l-[6px]",
  last: "rounded-bubble rounded-l-[6px]",
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked (insecure context); nothing useful to show
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={copied ? "Copied" : "Copy message"}
      title={copied ? "Copied" : "Copy message"}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-fg-3 opacity-0 transition-opacity duration-150 group-focus-within/msg:opacity-100 group-hover/msg:opacity-100 hover:bg-hover hover:text-fg focus-visible:opacity-100"
    >
      {copied ? (
        <CheckIcon width={16} height={16} className="text-ok" />
      ) : (
        <CopyIcon width={16} height={16} />
      )}
    </button>
  );
}

export function MessageBubble({
  message,
  isOwn,
  position,
  showSender,
  showMeta,
  readState,
  onRetry,
}: MessageBubbleProps) {
  const isSending = message.status === "sending";
  const isFailed = message.status === "failed";
  const canCopy = !isSending && !isFailed;
  const startsRun = position === "single" || position === "first";

  return (
    <div
      className={`flex flex-col ${isOwn ? "items-end" : "items-start"} ${
        startsRun ? "mt-3 first:mt-0" : "mt-0.5"
      } ${message.clientKey ? "animate-message-in" : ""}`}
    >
      {showSender && (
        <span className="px-1 pb-1 text-xs font-semibold text-accent">
          {message.sender.username}
        </span>
      )}

      <div
        className={`group/msg flex max-w-[85%] items-center gap-1 md:max-w-[75%] ${
          isOwn ? "flex-row-reverse" : ""
        }`}
      >
        <div
          className={`min-w-0 text-[15px] leading-5.5 wrap-break-word whitespace-pre-wrap transition-opacity duration-200 ${
            isOwn
              ? `bubble-out ${ownCorners[position]}`
              : `bubble-in text-fg ${otherCorners[position]}`
          } ${isSending ? "opacity-60" : ""} ${
            isFailed ? "outline-2 outline-danger" : ""
          }`}
        >
          {message.content}
        </div>
        {canCopy && <CopyButton text={message.content} />}
      </div>

      {(showMeta || isFailed || isSending) && (
        <div className="mt-1 mb-0.5 flex items-center gap-1.5 px-1 text-xs text-fg-3 tabular-nums">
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
                {formatClock(message.createdAt)}
              </time>
              {readState && <ReadStatus state={readState} />}
            </>
          )}
        </div>
      )}
    </div>
  );
}
