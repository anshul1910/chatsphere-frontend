import { useRooms } from "../../hooks/useRooms";
import { Button } from "../common/Button";
import { SearchIcon, UsersIcon } from "../common/icons";
import { RoomListItem } from "./RoomListItem";

interface RoomListProps {
  onFindPeople: () => void;
  onNewGroup: () => void;
}

const headerButton =
  "grid size-10 cursor-pointer place-items-center rounded-xl border border-line bg-glass text-fg transition duration-150 hover:brightness-110 active:scale-97";

export function RoomList({ onFindPeople, onNewGroup }: RoomListProps) {
  const { rooms, selectedRoom, isLoading, error, selectRoom, reload } =
    useRooms();

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold text-fg">Chats</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onFindPeople}
            aria-label="Find people"
            className={headerButton}
          >
            <SearchIcon />
          </button>
          <button
            type="button"
            onClick={onNewGroup}
            aria-label="New group"
            className={headerButton}
          >
            <UsersIcon />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2" aria-busy="true">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-16 animate-pulse rounded-2xl bg-glass" />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-danger bg-glass-2 p-4 text-sm text-danger"
        >
          {error}
          <Button variant="glass" onClick={() => void reload()}>
            Try again
          </Button>
        </div>
      ) : rooms.length === 0 ? (
        <p className="rounded-2xl border border-line bg-glass p-4 text-sm text-fg-2">
          No conversations yet. Use the search icon to find someone and start
          chatting.
        </p>
      ) : (
        <ul className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
          {rooms.map((room) => (
            <li key={room.id}>
              <RoomListItem
                room={room}
                selected={room.id === selectedRoom?.id}
                onSelect={selectRoom}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
