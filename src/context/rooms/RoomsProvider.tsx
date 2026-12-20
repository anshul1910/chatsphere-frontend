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
import { useAuth } from "../../hooks/useAuth";
import type { ReadPayload } from "../../types/socket";

export function RoomsProvider({ children }: { children: ReactNode }) {
  const socket = useSocket();

  const { user } = useAuth();
  const myId = user?.id;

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

  // First load. State is set in promise callbacks, and ignored after unmount.
  useEffect(() => {
    let cancelled = false;

    roomService
      .listRooms()
      .then((res) => {
        if (cancelled) return;
        setRooms(res.rooms);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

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

  const noteMessage = useCallback(
    (message: Message) => {
      setRooms((prev) => {
        const room = prev.find((r) => r.id === message.roomId);
        if (!room) return prev;

        const isIncoming = message.sender.id !== myId;

        const updated: Room = {
          ...room,
          unreadCount: isIncoming ? room.unreadCount + 1 : room.unreadCount,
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
    },
    [myId],
  );

  useEffect(() => {
    const handleRoomNew = (room: Room) => {
      setRooms((prev) =>
        prev.some((r) => r.id === room.id) ? prev : [room, ...prev],
      );
    };

    const handleRead = (payload: ReadPayload) => {
      if (payload.userId !== myId) return; // other people reading doesn't change my count
      setRooms((prev) =>
        prev.map((r) =>
          r.id === payload.roomId && r.unreadCount > 0
            ? { ...r, unreadCount: 0 }
            : r,
        ),
      );
    };

    socket.on("room:new", handleRoomNew);
    socket.on("message:new", noteMessage);
    socket.on("messages:read", handleRead);

    return () => {
      socket.off("room:new", handleRoomNew);
      socket.off("message:new", noteMessage);
      socket.off("messages:read", handleRead);
    };
  }, [socket, noteMessage, myId]);

  // After a dropped connection, anything that happened meanwhile was missed
  useEffect(() => {
    const handleReconnect = () => void reload();
    socket.io.on("reconnect", handleReconnect);
    return () => {
      socket.io.off("reconnect", handleReconnect);
    };
  }, [socket, reload]);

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
