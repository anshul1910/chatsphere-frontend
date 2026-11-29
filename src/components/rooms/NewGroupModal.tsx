import { useState, type FormEvent } from "react";
import { useRooms } from "../../hooks/useRooms";
import { useUserSearch } from "../../hooks/useUserSearch";
import type { PublicUser } from "../../types/user";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { Avatar } from "../common/Avatar";
import { Button } from "../common/Button";
import { XIcon } from "../common/icons";
import { Modal } from "../common/Modal";
import { TextField } from "../common/TextField";

interface NewGroupModalProps {
  open: boolean;
  onClose: () => void;
}

function GroupForm({ onClose }: { onClose: () => void }) {
  const { createGroup } = useRooms();
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [members, setMembers] = useState<PublicUser[]>([]);
  const [nameError, setNameError] = useState<string>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const { users, isLoading, error, hasSearched } = useUserSearch(query);
  const trimmedQuery = query.trim();

  const selectedIds = new Set(members.map((member) => member.id));
  const candidates = users.filter((user) => !selectedIds.has(user.id));

  function addMember(user: PublicUser) {
    setMembers((prev) => [...prev, user]);
    setQuery("");
    setFormError(null);
  }

  function removeMember(id: string) {
    setMembers((prev) => prev.filter((member) => member.id !== id));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const groupName = name.trim();
    if (groupName.length < 2 || groupName.length > 50) {
      setNameError("Group name must be 2 to 50 characters.");
      return;
    }
    setNameError(undefined);

    if (members.length < 1) {
      setFormError("Add at least one member.");
      return;
    }

    setFormError(null);
    setIsSaving(true);
    try {
      await createGroup({
        name: groupName,
        memberIds: members.map((member) => member.id),
      });
      onClose();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextField
        label="Group name"
        autoFocus
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={nameError}
      />

      {members.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Selected members">
          {members.map((member) => (
            <li
              key={member.id}
              className="flex animate-pop-in items-center gap-2 rounded-full border border-line bg-glass py-1 pr-2 pl-1"
            >
              <Avatar
                username={member.username}
                src={member.avatar}
                size="sm"
              />
              <span className="text-sm font-semibold text-fg">
                {member.username}
              </span>
              <button
                type="button"
                onClick={() => removeMember(member.id)}
                aria-label={`Remove ${member.username}`}
                className="grid size-6 cursor-pointer place-items-center rounded-full text-fg-2 transition duration-150 hover:bg-glass-2 active:scale-90"
              >
                <XIcon width={14} height={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div>
        <TextField
          label="Add members"
          type="search"
          placeholder="Search by username or exact email"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
        />

        <div className="mt-2 max-h-48 overflow-y-auto" aria-live="polite">
          {error && (
            <p role="alert" className="px-1 py-2 text-sm text-danger">
              {error}
            </p>
          )}
          {isLoading && candidates.length === 0 && (
            <p className="px-1 py-2 text-sm text-fg-3">Searching…</p>
          )}
          {hasSearched && candidates.length === 0 && (
            <p className="px-1 py-2 text-sm text-fg-3">
              No one new found for “{trimmedQuery}”.
            </p>
          )}
          {candidates.length > 0 && (
            <ul className="flex flex-col gap-1">
              {candidates.map((user) => (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => addMember(user)}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-transparent p-2 text-left transition duration-150 hover:border-line hover:bg-glass active:scale-99"
                  >
                    <Avatar
                      username={user.username}
                      src={user.avatar}
                      size="sm"
                    />
                    <span className="min-w-0 flex-1 truncate font-semibold text-fg">
                      {user.username}
                    </span>
                    <span className="text-sm font-semibold text-accent">
                      Add
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-2xl border border-danger bg-glass-2 px-4 py-3 text-sm text-danger"
        >
          {formError}
        </div>
      )}

      <div className="mt-2 flex gap-3">
        <Button type="submit" isLoading={isSaving} className="flex-1">
          Create group
        </Button>
        <Button type="button" variant="glass" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function NewGroupModal({ open, onClose }: NewGroupModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="New group">
      <GroupForm onClose={onClose} />
    </Modal>
  );
}
