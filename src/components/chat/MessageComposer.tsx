import { useState, type FormEvent, type KeyboardEvent } from "react";
import { SendIcon } from "../common/icons";

interface MessageComposerProps {
  onSend: (content: string) => Promise<void>;
  onTyping?: () => void;
  onStopTyping?: () => void;
  disabled?: boolean;
}

export function MessageComposer({
  onSend,
  onTyping,
  onStopTyping,
  disabled = false,
}: MessageComposerProps) {
  const [text, setText] = useState("");
  const canSend = text.trim().length > 0 && !disabled;

  function submit() {
    const content = text.trim();
    if (!content || disabled) return;
    setText("");
    onStopTyping?.();
    void onSend(content);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-3 border-t border-line bg-surface px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-6"
    >
      <textarea
        rows={1}
        value={text}
        maxLength={2000}
        disabled={disabled}
        aria-label="Message"
        placeholder="Write a message…"
        onChange={(event) => {
          const value = event.target.value;
          setText(value);
          if (value.trim()) onTyping?.();
          else onStopTyping?.();
        }}
        onBlur={onStopTyping}
        onKeyDown={handleKeyDown}
        className="field-sizing-content max-h-32 min-h-12 flex-1 resize-none rounded-panel border border-line-strong bg-app px-3 py-3 text-[15px] text-fg transition-colors duration-150 placeholder:text-fg-3 focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={!canSend}
        aria-label="Send message"
        className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-panel bg-action text-on-action transition-colors duration-150 hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        <SendIcon />
      </button>
    </form>
  );
}
