interface LogoProps {
  size?: number;
  /** White mark for use on the dark navy panel */
  inverse?: boolean;
}

export function Logo({ size = 40, inverse = false }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="ChatSphere logo"
    >
      <rect
        width="48"
        height="48"
        rx="12"
        className={inverse ? "fill-white" : "fill-action"}
      />
      <path
        d="M13 19.5a4.5 4.5 0 0 1 4.5-4.5h13a4.5 4.5 0 0 1 4.5 4.5v7a4.5 4.5 0 0 1-4.5 4.5H24l-6 5v-5h-.5A4.5 4.5 0 0 1 13 26.5z"
        className={inverse ? "fill-panel" : "fill-white"}
      />
    </svg>
  );
}
