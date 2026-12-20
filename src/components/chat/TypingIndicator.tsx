interface TypingIndicatorProps {
  names: string[];
}

function describe(names: string[]): string {
  if (names.length === 1) return `${names[0]} is typing`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing`;
  return "Several people are typing";
}

export function TypingIndicator({ names }: TypingIndicatorProps) {
  // The row keeps its height so the list doesn't jump when typing starts or stops
  return (
    <div className="h-11 px-4 md:px-6" aria-live="polite">
      {names.length > 0 && (
        <div className="flex animate-fade-in items-center gap-2.5">
          <span
            className="bubble-in flex items-center gap-1 rounded-bubble rounded-bl-[6px] px-3.5! py-3!"
            aria-hidden="true"
          >
            <span className="typing-dot" />
            <span className="typing-dot" style={{ animationDelay: "0.15s" }} />
            <span className="typing-dot" style={{ animationDelay: "0.3s" }} />
          </span>
          <span className="text-xs text-fg-3">{describe(names)}</span>
        </div>
      )}
    </div>
  );
}
