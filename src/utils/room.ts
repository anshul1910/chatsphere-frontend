import type { Room } from "../types/room";
import type { PublicUser } from "../types/user";

export function getDmPartner(
  room: Room,
  myId: string | undefined,
): PublicUser | undefined {
  if (room.isGroup) return undefined;
  return room.members.find((member) => member.id !== myId);
}
