import { useRooms } from "../../hooks/useRooms";
import { Button } from "../common/Button";
import { SearchIcon, UsersIcon } from "../common/icons";
import { RoomListItem } from "./RoomListItem";

interface RoomListProps {
  onFindPeople: () => void;
  onNewGroup: () => void;
}

const headerButton =
  "grid size-11 cursor-pointer place-items-center rounded-lg border border-line-strong text-fg transition-colors duration-150 hover:bg-hover";

export function RoomList({ onFindPeople, onNewGroup }: RoomListProps) {
  const { rooms, selectedRoom, isLoading, error, selectRoom, reload } =
    useRooms();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-2">
        <h2 className="text-xl font-semibold text-fg">Chats</h2>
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

      <div className="flex min-h-0 flex-1 flex-col p-2">
        {isLoading ? (
          <div className="flex flex-col gap-1" aria-busy="true">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="h-16 animate-pulse rounded-lg bg-hover" />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-lg border border-danger bg-danger-soft p-4 text-sm text-danger"
          >
            {error}
            <Button variant="secondary" onClick={() => void reload()}>
              Try again
            </Button>
          </div>
        ) : rooms.length === 0 ? (
          <p className="rounded-lg border border-line p-4 text-sm text-fg-2">
            No conversations yet. Use the search icon to find someone and start
            chatting.
          </p>
        ) : (
          <ul className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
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
    </div>
  );
}
