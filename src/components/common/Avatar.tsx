import { useState } from "react";

type AvatarSize = "sm" | "md" | "lg";

interface AvatarProps {
  username: string;
  src?: string;
  size?: AvatarSize;
  online?: boolean;
}

// Flat tints (no gradients). The same username always gets the same tint.
const tints = [
  "bg-tint-1 text-tint-1-fg",
  "bg-tint-2 text-tint-2-fg",
  "bg-tint-3 text-tint-3-fg",
  "bg-tint-4 text-tint-4-fg",
  "bg-tint-5 text-tint-5-fg",
  "bg-tint-6 text-tint-6-fg",
];

const sizes: Record<AvatarSize, string> = {
  sm: "size-8 text-xs",
  md: "size-11 text-[15px]",
  lg: "size-24 text-3xl",
};

function pickTint(seed: string): string {
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return tints[hash % tints.length] ?? tints[0] ?? "";
}

export function Avatar({ username, src, size = "md", online }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <span
      className={`relative grid shrink-0 place-items-center rounded-full font-semibold ${pickTint(username)} ${sizes[size]}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={username}
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full rounded-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{username.slice(0, 2).toUpperCase()}</span>
      )}
      {online !== undefined && (
        <span
          className={`absolute -right-px -bottom-px size-3.25 rounded-full border-[2.5px] [border-color:var(--surface)] ${
            online ? "bg-ok" : "bg-fg-3"
          }`}
          role="img"
          aria-label={online ? "Online" : "Offline"}
        />
      )}
    </span>
  );
}
