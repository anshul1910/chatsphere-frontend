import { useAuth } from "../../hooks/useAuth";
import { usePresence } from "../../hooks/usePresence";
import type { Room } from "../../types/room";
import { getDmPartner } from "../../utils/room";
import { Avatar } from "../common/Avatar";
import { ChevronLeftIcon } from "../common/icons";

interface ChatHeaderProps {
  room: Room;
  onBack: () => void;
}

export function ChatHeader({ room, onBack }: ChatHeaderProps) {
  const { user } = useAuth();
  const { isOnline } = usePresence();

  const partner = getDmPartner(room, user?.id);
  const partnerOnline = partner ? isOnline(partner.id) : false;
  const onlineMembers = room.members.filter(
    (member) => member.id !== user?.id && isOnline(member.id),
  ).length;

  const subtitle = room.isGroup
    ? `${room.members.length} members${onlineMembers > 0 ? ` · ${onlineMembers} online` : ""}`
    : partnerOnline
      ? "Online"
      : "Offline";

  return (
    <header className="flex items-center gap-3 border-b border-line p-4">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to chats"
        className="grid size-10 cursor-pointer place-items-center rounded-xl border border-line bg-glass text-fg transition duration-150 hover:brightness-110 active:scale-97 md:hidden"
      >
        <ChevronLeftIcon />
      </button>
      <Avatar
        username={room.name}
        src={room.avatar}
        online={partner ? partnerOnline : undefined}
      />
      <div className="min-w-0">
        <h2 className="truncate font-display text-lg font-bold text-fg">
          {room.name}
        </h2>
        <p
          className={`text-sm ${!room.isGroup && partnerOnline ? "text-ok" : "text-fg-3"}`}
        >
          {subtitle}
        </p>
      </div>
    </header>
  );
}
