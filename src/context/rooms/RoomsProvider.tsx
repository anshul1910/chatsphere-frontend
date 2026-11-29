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
import type { Message } from "../../types/message";
import { useSocket } from "../../hooks/useSocket";

export function RoomsProvider({ children }: { children: ReactNode }) {
  const socket = useSocket();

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

  const noteMessage = useCallback((message: Message) => {
    setRooms((prev) => {
      const room = prev.find((r) => r.id === message.roomId);
      if (!room) return prev;

      const updated: Room = {
        ...room,
        lastMessage: {
          id: message.id,
          content: message.content,
          senderId: message.sender.id,
          createdAt: message.createdAt,
        },
        updatedAt: message.createdAt,
      };
      return [updated, ...prev.filter((r) => r.id !== room.id)];
    });
  }, []);

  useEffect(() => {
    const handleRoomNew = (room: Room) => {
      setRooms((prev) =>
        prev.some((r) => r.id === room.id) ? prev : [room, ...prev],
      );
    };

    socket.on("room:new", handleRoomNew);
    socket.on("message:new", noteMessage);

    return () => {
      socket.off("room:new", handleRoomNew);
      socket.off("message:new", noteMessage);
    };
  }, [socket, noteMessage]);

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
      noteMessage,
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
      noteMessage,
    ],
  );

  return (
    <RoomsContext.Provider value={value}>{children}</RoomsContext.Provider>
  );
}
