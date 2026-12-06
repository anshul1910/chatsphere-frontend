import { useAuth } from "../../hooks/useAuth";
import type { Room } from "../../types/room";
import { Avatar } from "../common/Avatar";
import { usePresence } from "../../hooks/usePresence";
import { getDmPartner } from "../../utils/room";

interface RoomListItemProps {
  room: Room;
  selected: boolean;
  onSelect: (id: string) => void;
}

export function RoomListItem({ room, selected, onSelect }: RoomListItemProps) {
  const { user } = useAuth();
  const { isOnline } = usePresence();
  const partner = getDmPartner(room, user?.id);
  const last = room.lastMessage;
  const preview = last
    ? `${last.senderId === user?.id ? "You: " : ""}${last.content}`
    : "No messages yet";
  const hasUnread = room.unreadCount > 0 && !selected;

  return (
    <button
      type="button"
      onClick={() => onSelect(room.id)}
      aria-current={selected ? "true" : undefined}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 ${
        selected ? "bg-soft" : "hover:bg-hover"
      }`}
    >
      <Avatar
        username={room.name}
        src={room.avatar}
        online={partner ? isOnline(partner.id) : undefined}
      />
      <span className="min-w-0 flex-1">
        <span
          className={`block truncate text-[15px] text-fg ${hasUnread ? "font-semibold" : "font-medium"}`}
        >
          {room.name}
        </span>
        <span
          className={`block truncate text-sm ${hasUnread ? "font-medium text-fg" : "text-fg-3"}`}
        >
          {preview}
        </span>
      </span>

      {hasUnread && (
        <span
          key={room.unreadCount}
          aria-label={`${room.unreadCount} unread messages`}
          className="grid h-5.5 min-w-5.5 shrink-0 animate-pop-in place-items-center rounded-full bg-highlight px-1.5 text-xs font-semibold text-highlight-fg"
        >
          {room.unreadCount > 99 ? "99+" : room.unreadCount}
        </span>
      )}
    </button>
  );
}
