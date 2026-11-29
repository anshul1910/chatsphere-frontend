import { useContext } from "react";
import { RoomsContext, type RoomsContextValue } from "../context/rooms";

export function useRooms(): RoomsContextValue {
  const context = useContext(RoomsContext);

  if (!context) {
    throw new Error("useRooms must be used within a RoomsProvider");
  }

  return context;
}
