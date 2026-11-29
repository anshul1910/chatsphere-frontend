import { createContext } from "react";
import type { CreateGroupPayload, Room } from "../../types/room";

export interface RoomsContextValue {
  rooms: Room[];
  selectedRoom: Room | null;
  isLoading: boolean;
  error: string | null;
  selectRoom: (id: string | null) => void;
  openDm: (userId: string) => Promise<void>;
  createGroup: (payload: CreateGroupPayload) => Promise<void>;
  reload: () => Promise<void>;
}

export const RoomsContext = createContext<RoomsContextValue | null>(null);
