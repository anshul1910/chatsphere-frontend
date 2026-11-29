import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { roomService } from "../../api/services";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { CreateGroupPayload, Room } from "../../types/room";
import { RoomsContext, type RoomsContextValue } from "./RoomsContext";

export function RoomsProvider({ children }: { children: ReactNode }) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const res = await roomService.listRooms();
      setRooms(res.rooms);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const showRoom = useCallback((room: Room) => {
    setRooms((prev) => [room, ...prev.filter((r) => r.id !== room.id)]);
    setSelectedId(room.id);
  }, []);

  const openDm = useCallback(
    async (userId: string) => {
      const res = await roomService.openDm(userId);
      showRoom(res.room);
    },
    [showRoom],
  );

  const createGroup = useCallback(
    async (payload: CreateGroupPayload) => {
      const res = await roomService.createGroup(payload);
      showRoom(res.room);
    },
    [showRoom],
  );

  const selectRoom = useCallback((id: string | null) => {
    setSelectedId(id);
  }, []);

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.id === selectedId) ?? null,
    [rooms, selectedId],
  );

  const value = useMemo<RoomsContextValue>(
    () => ({
      rooms,
      selectedRoom,
      isLoading,
      error,
      selectRoom,
      openDm,
      createGroup,
      reload,
    }),
    [
      rooms,
      selectedRoom,
      isLoading,
      error,
      selectRoom,
      openDm,
      createGroup,
      reload,
    ],
  );

  return (
    <RoomsContext.Provider value={value}>{children}</RoomsContext.Provider>
  );
}
