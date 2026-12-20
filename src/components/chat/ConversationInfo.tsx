import { useAuth } from "../../hooks/useAuth";
import { usePresence } from "../../hooks/usePresence";
import type { Room } from "../../types/room";
import { formatLongDate } from "../../utils/formatTime";
import { getDmPartner } from "../../utils/room";
import { Avatar } from "../common/Avatar";
import { XIcon } from "../common/icons";

interface ConversationInfoProps {
  room: Room;
  onClose: () => void;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <dt className="text-fg-3">{label}</dt>
      <dd className="min-w-0 truncate text-right text-fg">{value}</dd>
    </div>
  );
}

export function ConversationInfo({ room, onClose }: ConversationInfoProps) {
  const { user } = useAuth();
  const { isOnline } = usePresence();

  const partner = getDmPartner(room, user?.id);
  const partnerOnline = partner ? isOnline(partner.id) : false;
  const creator = room.members.find((member) => member.id === room.createdBy);

  // You first, then everyone else alphabetically
  const members = [...room.members].sort((a, b) => {
    if (a.id === user?.id) return -1;
    if (b.id === user?.id) return 1;
    return a.username.localeCompare(b.username);
  });

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="flex items-center justify-between px-5 pt-4">
        <h2 className="text-sm font-semibold text-fg-2">Conversation info</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close conversation info"
          className="grid size-10 cursor-pointer place-items-center rounded-lg text-fg-2 transition-colors duration-150 hover:bg-hover"
        >
          <XIcon />
        </button>
      </div>

      <div className="flex flex-col items-center px-5 pt-4 text-center">
        <Avatar
          username={room.name}
          src={room.avatar}
          size="lg"
          online={partner ? partnerOnline : undefined}
        />
        <h3 className="mt-4 max-w-full truncate text-lg font-semibold text-fg">
          {room.name}
        </h3>
        <p
          className={`text-sm ${partner && partnerOnline ? "font-medium text-ok" : "text-fg-3"}`}
        >
          {room.isGroup
            ? `${room.members.length} members`
            : partnerOnline
              ? "Online"
              : "Offline"}
        </p>
      </div>

      <section className="mx-5 mt-6 border-t border-line pt-4">
        <h4 className="mb-1 text-sm font-semibold text-fg-2">Details</h4>
        <dl>
          {partner && <DetailRow label="Username" value={partner.username} />}
          <DetailRow
            label="Type"
            value={room.isGroup ? "Group chat" : "Direct message"}
          />
          {room.isGroup && creator && (
            <DetailRow
              label="Created by"
              value={creator.id === user?.id ? "You" : creator.username}
            />
          )}
          <DetailRow label="Started" value={formatLongDate(room.createdAt)} />
        </dl>
      </section>

      <section className="mx-5 mt-5 mb-6 border-t border-line pt-4">
        <h4 className="mb-2 text-sm font-semibold text-fg-2">
          {room.isGroup ? "Members" : "In this chat"}
        </h4>
        <ul className="flex flex-col gap-1">
          {members.map((member) => (
            <li key={member.id} className="flex items-center gap-3 py-1.5">
              <Avatar
                username={member.username}
                src={member.avatar}
                size="sm"
                online={member.id === user?.id || isOnline(member.id)}
              />
              <span className="min-w-0 flex-1 truncate text-sm text-fg">
                {member.username}
              </span>
              {member.id === user?.id && (
                <span className="text-xs text-fg-3">You</span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
