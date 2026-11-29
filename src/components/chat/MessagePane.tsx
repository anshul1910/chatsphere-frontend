import { useMessages } from "../../hooks/useMessages";
import { useRooms } from "../../hooks/useRooms";
import type { Room } from "../../types/room";
import { MessageComposer } from "./MessageComposer";
import { MessageList } from "./MessageList";

export function MessagePane({ room }: { room: Room }) {
  const { noteMessage } = useRooms();
  const {
    messages,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    loadMore,
    send,
    retry,
  } = useMessages(room.id, noteMessage);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MessageList
        messages={messages}
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        hasMore={hasMore}
        error={error}
        isGroup={room.isGroup}
        onLoadMore={() => void loadMore()}
        onRetry={(id) => void retry(id)}
      />
      <MessageComposer onSend={send} disabled={isLoading} />
    </div>
  );
}
