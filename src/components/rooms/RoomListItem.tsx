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

  return (
    <button
      type="button"
      onClick={() => onSelect(room.id)}
      aria-current={selected ? "true" : undefined}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition duration-150 active:scale-98 ${
        selected
          ? "border-line bg-glass-2"
          : "border-transparent hover:bg-glass"
      }`}
    >
      <Avatar
        username={room.name}
        src={room.avatar}
        online={partner ? isOnline(partner.id) : undefined}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-fg">
          {room.name}
        </span>
        <span className="block truncate text-sm text-fg-3">{preview}</span>
      </span>
    </button>
  );
}
