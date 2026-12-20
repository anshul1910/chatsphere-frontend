import { useMemo, useState } from "react";
import { useRooms } from "../../hooks/useRooms";
import { Button } from "../common/Button";
import { Logo } from "../common/Logo";
import { PlusIcon, SearchIcon, UsersIcon } from "../common/icons";
import { RoomListItem } from "./RoomListItem";

interface RoomListProps {
  onFindPeople: () => void;
  onNewGroup: () => void;
}

const headerButton =
  "grid size-10 cursor-pointer place-items-center rounded-lg border border-line text-fg transition-colors duration-150 hover:bg-hover";

export function RoomList({ onFindPeople, onNewGroup }: RoomListProps) {
  const { rooms, selectedRoom, isLoading, error, selectRoom, reload } =
    useRooms();
  const [query, setQuery] = useState("");

  const visibleRooms = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return rooms;
    return rooms.filter((room) => room.name.toLowerCase().includes(term));
  }, [rooms, query]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2.5 px-4 pt-4 pb-2">
        <Logo size={32} />
        <h1 className="flex-1 font-serif text-[26px] leading-none text-fg">
          ChatSphere
        </h1>
        <button
          type="button"
          onClick={onFindPeople}
          aria-label="New chat"
          title="New chat"
          className={headerButton}
        >
          <PlusIcon />
        </button>
        <button
          type="button"
          onClick={onNewGroup}
          aria-label="New group"
          title="New group"
          className={headerButton}
        >
          <UsersIcon />
        </button>
      </div>

      <div className="px-4 pt-2 pb-2">
        <label className="sr-only" htmlFor="chat-search">
          Search chats
        </label>
        <div className="flex h-10 items-center gap-2 rounded-lg border border-line bg-hover px-3 text-fg-3 focus-within:border-line-strong focus-within:text-fg-2">
          <SearchIcon width={18} height={18} />
          <input
            id="chat-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chats"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-fg-3"
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-2 pb-2">
        {isLoading ? (
          <div className="flex flex-col gap-1" aria-busy="true">
            {[0, 1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-16 animate-pulse rounded-panel bg-hover"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="m-2 flex flex-col items-start gap-3 rounded-panel border border-danger bg-danger-soft p-4 text-sm text-danger"
          >
            {error}
            <Button variant="secondary" onClick={() => void reload()}>
              Try again
            </Button>
          </div>
        ) : rooms.length === 0 ? (
          <p className="m-2 rounded-panel border border-line p-4 text-sm text-fg-2">
            No conversations yet. Use the + button to find someone and start
            chatting.
          </p>
        ) : visibleRooms.length === 0 ? (
          <p className="m-2 p-2 text-sm text-fg-2">
            No chats match “{query.trim()}”.
          </p>
        ) : (
          <ul className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
            {visibleRooms.map((room) => (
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
