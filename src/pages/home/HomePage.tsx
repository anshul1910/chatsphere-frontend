import { useState } from "react";
import { Avatar } from "../../components/common/Avatar";
import { Button } from "../../components/common/Button";
import { ChevronLeftIcon } from "../../components/common/icons";
import { Logo } from "../../components/common/Logo";
import { ThemeToggle } from "../../components/common/ThemeToggle";
import { RoomList } from "../../components/rooms/RoomList";
import { ProfileModal } from "../../components/users/ProfileModal";
import { UserSearchModal } from "../../components/users/UserSearchModal";
import { useAuth } from "../../hooks/useAuth";
import { useRooms } from "../../hooks/useRooms";
import type { PublicUser } from "../../types/user";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { NewGroupModal } from "../../components/rooms/NewGroupModal";

export function HomePage() {
  const { user, logout } = useAuth();
  const { selectedRoom, selectRoom, openDm } = useRooms();
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [groupOpen, setGroupOpen] = useState(false);

  async function handleSelectUser(selected: PublicUser) {
    setSearchOpen(false);
    try {
      await openDm(selected.id);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  if (!user) return null;

  return (
    <div className="relative h-screen overflow-hidden p-3 md:p-5">
      <div className="orb -left-40 -top-44 size-140 bg-brand" />
      <div className="orb -right-36 -bottom-40 size-120 bg-signal" />

      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col gap-3">
        {actionError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-2xl border border-danger bg-glass-2 px-4 py-3 text-sm text-danger"
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="cursor-pointer font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex min-h-0 flex-1 gap-4">
          <aside
            className={`glass min-h-0 w-full flex-col gap-4 rounded-[28px] p-4 md:flex md:w-80 md:shrink-0 ${
              selectedRoom ? "hidden" : "flex"
            }`}
          >
            <div className="min-h-0 flex-1">
              <RoomList
                onFindPeople={() => setSearchOpen(true)}
                onNewGroup={() => setGroupOpen(true)}
              />
            </div>

            <div className="flex items-center gap-3 border-t border-line pt-4">
              <Avatar username={user.username} src={user.avatar} size="sm" />
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="min-w-0 flex-1 cursor-pointer truncate text-left font-semibold text-fg hover:underline"
              >
                {user.username}
              </button>
              <ThemeToggle />
              <Button variant="glass" onClick={logout}>
                Log out
              </Button>
            </div>
          </aside>

          <main
            className={`glass min-h-0 flex-1 flex-col rounded-[28px] md:flex ${
              selectedRoom ? "flex" : "hidden"
            }`}
          >
            {selectedRoom ? (
              <>
                <header className="flex items-center gap-3 border-b border-line p-4">
                  <button
                    type="button"
                    onClick={() => selectRoom(null)}
                    aria-label="Back to chats"
                    className="grid size-10 cursor-pointer place-items-center rounded-xl border border-line bg-glass text-fg transition duration-150 hover:brightness-110 active:scale-97 md:hidden"
                  >
                    <ChevronLeftIcon />
                  </button>
                  <Avatar
                    username={selectedRoom.name}
                    src={selectedRoom.avatar}
                  />
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-lg font-bold text-fg">
                      {selectedRoom.name}
                    </h2>
                    <p className="text-sm text-fg-3">
                      {selectedRoom.isGroup
                        ? `${selectedRoom.members.length} members`
                        : "Direct message"}
                    </p>
                  </div>
                </header>
                <div className="grid flex-1 place-items-center p-6 text-center text-fg-3">
                  Messages will appear here in the next feature.
                </div>
              </>
            ) : (
              <div className="grid flex-1 place-items-center p-6 text-center">
                <div className="flex flex-col items-center gap-4">
                  <Logo size={56} />
                  <h2 className="font-display text-2xl font-bold text-fg">
                    Select a conversation
                  </h2>
                  <p className="max-w-xs text-fg-2">
                    Pick a chat on the left, or find someone new to talk to.
                  </p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      <UserSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={(selected) => void handleSelectUser(selected)}
      />
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      <NewGroupModal open={groupOpen} onClose={() => setGroupOpen(false)} />
    </div>
  );
}
