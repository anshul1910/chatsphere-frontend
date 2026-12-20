import { useMessages } from "../../hooks/useMessages";
import { useRooms } from "../../hooks/useRooms";
import { useTyping } from "../../hooks/useTyping";
import type { Room } from "../../types/room";
import { MessageComposer } from "./MessageComposer";
import { MessageList } from "./MessageList";
import { TypingIndicator } from "./TypingIndicator";
import { useMarkRead } from "../../hooks/useMarkRead";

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
  useMarkRead(room.id, messages, !isLoading);
  const { typingUserIds, notifyTyping, stopTyping } = useTyping(room.id);

  const typingNames = room.members
    .filter((member) => typingUserIds.includes(member.id))
    .map((member) => member.username);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MessageList
        messages={messages}
        memberIds={room.members.map((member) => member.id)}
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        hasMore={hasMore}
        error={error}
        isGroup={room.isGroup}
        roomName={room.name}
        onLoadMore={() => void loadMore()}
        onRetry={(id) => void retry(id)}
      />
      <TypingIndicator names={typingNames} />
      <MessageComposer
        onSend={send}
        onTyping={notifyTyping}
        onStopTyping={stopTyping}
        disabled={isLoading}
      />
    </div>
  );
}
