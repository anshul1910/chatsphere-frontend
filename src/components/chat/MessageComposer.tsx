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
      className="flex items-end gap-3 border-t border-line p-4"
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
        className="field-sizing-content max-h-32 min-h-12 flex-1 resize-none rounded-2xl border border-line bg-field px-4 py-3 text-fg transition duration-150 placeholder:text-fg-3 focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={!canSend}
        aria-label="Send message"
        className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-2xl bg-action text-white transition duration-150 hover:brightness-110 active:scale-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <SendIcon />
      </button>
    </form>
  );
}
