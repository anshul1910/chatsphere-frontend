import { useConnectionLost } from "../../hooks/useConnectionStatus";

export function ConnectionBanner() {
  const lost = useConnectionLost();
  if (!lost) return null;

  return (
    <div
      role="status"
      className="animate-fade-in rounded-2xl border border-line bg-glass-2 px-4 py-3 text-sm text-fg-2"
    >
      Connection lost. Reconnecting…
    </div>
  );
}
