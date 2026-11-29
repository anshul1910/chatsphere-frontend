import { createContext } from "react";

export interface PresenceContextValue {
  isOnline: (userId: string) => boolean;
}

export const PresenceContext = createContext<PresenceContextValue | null>(null);
