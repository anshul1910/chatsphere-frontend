import { useContext } from "react";
import {
  PresenceContext,
  type PresenceContextValue,
} from "../context/presence";

export function usePresence(): PresenceContextValue {
  const context = useContext(PresenceContext);

  if (!context) {
    throw new Error("usePresence must be used within a PresenceProvider");
  }

  return context;
}
