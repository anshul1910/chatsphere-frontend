import { useConnectionLost } from "../../hooks/useConnectionStatus";

export function ConnectionBanner() {
  const lost = useConnectionLost();
  if (!lost) return null;

  return (
    <div
      role="status"
      className="mx-4 mt-3 animate-fade-in rounded-lg border border-line-strong bg-hover px-4 py-2.5 text-sm text-fg-2"
    >
      Connection lost. Reconnecting…
    </div>
  );
}
