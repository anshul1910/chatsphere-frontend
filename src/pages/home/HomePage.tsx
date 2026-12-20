import { useEffect, useState } from "react";
import { Avatar } from "../../components/common/Avatar";
import { Button } from "../../components/common/Button";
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
import { MessagePane } from "../../components/chat/MessagePane";
import { ChatHeader } from "../../components/chat/ChatHeader";
import { ConnectionBanner } from "../../components/common/ConnectionBanner";
import { ConversationInfo } from "../../components/chat/ConversationInfo";
import { useMediaQuery } from "../../hooks/useMediaQuery";

export function HomePage() {
  const { user, logout } = useAuth();
  const { rooms, selectedRoom, selectRoom, openDm } = useRooms();
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [groupOpen, setGroupOpen] = useState(false);

  // Info panel: open by default on wide screens, closed on narrower ones.
  // The choice is remembered per conversation, so switching chats resets it.
  const isWide = useMediaQuery("(min-width: 1280px)");
  const [infoChoice, setInfoChoice] = useState<{
    roomId: string;
    open: boolean;
  } | null>(null);
  const infoOpen =
    selectedRoom !== null && infoChoice?.roomId === selectedRoom.id
      ? infoChoice.open
      : isWide;

  function toggleInfo() {
    if (!selectedRoom) return;
    setInfoChoice({ roomId: selectedRoom.id, open: !infoOpen });
  }

  function closeInfo() {
    if (selectedRoom) setInfoChoice({ roomId: selectedRoom.id, open: false });
  }

  // Escape closes the info drawer on screens where it overlays the chat
  useEffect(() => {
    if (!infoOpen || isWide) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeInfo();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  });

  // Unread total in the browser tab title (the open room doesn't count)
  const totalUnread = rooms.reduce(
    (sum, room) => sum + (room.id === selectedRoom?.id ? 0 : room.unreadCount),
    0,
  );

  useEffect(() => {
    document.title =
      totalUnread > 0 ? `(${totalUnread}) ChatSphere` : "ChatSphere";
  }, [totalUnread]);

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
    <div className="flex h-dvh flex-col bg-app text-fg">
      <ConnectionBanner />

      {actionError && (
        <div
          role="alert"
          className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-lg border border-danger bg-danger-soft px-4 py-2.5 text-sm text-danger"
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

      <div className="flex min-h-0 flex-1">
        <aside
          className={`sidebar-scope min-h-0 w-full flex-col border-r border-line bg-side text-fg md:flex md:w-80 md:shrink-0 ${
            selectedRoom ? "hidden" : "flex"
          }`}
        >
          <div className="min-h-0 flex-1">
            <RoomList
              onFindPeople={() => setSearchOpen(true)}
              onNewGroup={() => setGroupOpen(true)}
            />
          </div>

          <div className="flex items-center gap-1 border-t border-line py-2.5 pr-2 pl-4">
            <Avatar username={user.username} src={user.avatar} size="sm" />
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="ml-2 h-11 min-w-0 flex-1 cursor-pointer truncate rounded-lg px-2 text-left font-semibold text-fg transition-colors duration-150 hover:bg-hover"
            >
              {user.username}
            </button>
            <ThemeToggle />
            <Button variant="ghost" onClick={logout} className="px-2.5">
              Log out
            </Button>
          </div>
        </aside>

        <main
          className={`min-h-0 min-w-0 flex-1 md:flex ${
            selectedRoom ? "flex" : "hidden"
          }`}
        >
          <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-app">
            {selectedRoom ? (
              <>
                <ChatHeader
                  room={selectedRoom}
                  onBack={() => selectRoom(null)}
                  infoOpen={infoOpen}
                  onToggleInfo={toggleInfo}
                />
                <MessagePane key={selectedRoom.id} room={selectedRoom} />
              </>
            ) : (
              <div className="grid flex-1 place-items-center p-6 text-center">
                <div className="flex flex-col items-center">
                  <Logo size={48} />
                  <h2 className="mt-5 font-serif text-[32px] leading-tight text-fg">
                    Select a conversation
                  </h2>
                  <p className="mt-2 max-w-xs text-[15px] text-fg-2">
                    Pick a chat on the left, or use the + button to find
                    someone new to talk to.
                  </p>
                </div>
              </div>
            )}
          </div>

          {selectedRoom && infoOpen && (
            <>
              <div
                className="fixed inset-0 z-30 animate-fade-in bg-scrim xl:hidden"
                onClick={closeInfo}
                aria-hidden="true"
              />
              <aside
                aria-label="Conversation info"
                className="fixed inset-y-0 right-0 z-40 w-full max-w-sm animate-slide-in border-l border-line bg-surface shadow-(--shadow) xl:static xl:z-auto xl:w-80 xl:max-w-none xl:shrink-0 xl:animate-none xl:shadow-none"
              >
                <ConversationInfo room={selectedRoom} onClose={closeInfo} />
              </aside>
            </>
          )}
        </main>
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
