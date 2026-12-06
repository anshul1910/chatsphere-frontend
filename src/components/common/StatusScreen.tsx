import type { ReactNode } from "react";
import { Logo } from "./Logo";

interface StatusScreenProps {
  code?: string;
  title: string;
  message: string;
  children: ReactNode;
}

export function StatusScreen({
  code,
  title,
  message,
  children,
}: StatusScreenProps) {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden p-6">
      <div className="orb -left-40 -top-44 size-140 bg-brand" />
      <div className="orb -right-36 -bottom-40 size-120 bg-signal" />

      <div className="glass relative z-10 w-full max-w-md animate-pop-in rounded-[28px] p-10 text-center">
        <div className="flex justify-center">
          <Logo size={56} />
        </div>
        {code && (
          <p className="mt-5 font-display text-sm font-semibold tracking-[0.14em] text-accent uppercase">
            {code}
          </p>
        )}
        <h1 className="mt-2 font-display text-3xl font-bold text-fg">
          {title}
        </h1>
        <p className="mt-3 text-fg-2">{message}</p>
        <div className="mt-8 flex justify-center gap-3">{children}</div>
      </div>
    </div>
  );
}
