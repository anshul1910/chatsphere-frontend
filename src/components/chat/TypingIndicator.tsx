interface TypingIndicatorProps {
  names: string[];
}

function describe(names: string[]): string {
  if (names.length === 1) return `${names[0]} is typing`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing`;
  return "Several people are typing";
}

export function TypingIndicator({ names }: TypingIndicatorProps) {
  return (
    <div className="h-7 px-5 text-sm text-fg-3" aria-live="polite">
      {names.length > 0 && (
        <span className="flex animate-fade-in items-center gap-2">
          <span className="flex gap-1" aria-hidden="true">
            <span className="typing-dot" />
            <span className="typing-dot" style={{ animationDelay: "0.15s" }} />
            <span className="typing-dot" style={{ animationDelay: "0.3s" }} />
          </span>
          {describe(names)}
        </span>
      )}
    </div>
  );
}
