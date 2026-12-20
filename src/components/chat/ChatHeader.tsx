import { useAuth } from "../../hooks/useAuth";
import { usePresence } from "../../hooks/usePresence";
import type { Room } from "../../types/room";
import { getDmPartner } from "../../utils/room";
import { Avatar } from "../common/Avatar";
import { ChevronLeftIcon, InfoIcon } from "../common/icons";

interface ChatHeaderProps {
  room: Room;
  onBack: () => void;
  infoOpen: boolean;
  onToggleInfo: () => void;
}

export function ChatHeader({
  room,
  onBack,
  infoOpen,
  onToggleInfo,
}: ChatHeaderProps) {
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
    <header className="flex h-18 shrink-0 items-center gap-3 border-b border-line bg-surface px-4 md:px-5">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to chats"
        className="grid size-11 cursor-pointer place-items-center rounded-lg border border-line-strong text-fg transition-colors duration-150 hover:bg-hover md:hidden"
      >
        <ChevronLeftIcon />
      </button>
      <Avatar
        username={room.name}
        src={room.avatar}
        online={partner ? partnerOnline : undefined}
      />
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-base font-semibold text-fg">
          {room.name}
        </h2>
        <p
          className={`text-sm ${!room.isGroup && partnerOnline ? "text-ok" : "text-fg-3"}`}
        >
          {subtitle}
        </p>
      </div>
      <button
        type="button"
        onClick={onToggleInfo}
        aria-label="Conversation info"
        aria-expanded={infoOpen}
        className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors duration-150 hover:bg-hover ${
          infoOpen ? "bg-soft text-accent" : "text-fg-2"
        }`}
      >
        <InfoIcon />
      </button>
    </header>
  );
}
