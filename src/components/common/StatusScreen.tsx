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
    <div className="grid min-h-dvh place-items-center bg-app p-6">
      <div className="w-full max-w-md animate-pop-in rounded-panel border border-line bg-surface p-10 text-center">
        <div className="flex justify-center">
          <Logo size={48} />
        </div>
        {code && (
          <p className="mt-5 text-sm font-semibold tracking-wide text-accent">
            {code}
          </p>
        )}
        <h1
          className={`${code ? "mt-1" : "mt-5"} font-serif text-[32px] leading-tight text-fg`}
        >
          {title}
        </h1>
        <p className="mt-2 text-[15px] text-fg-2">{message}</p>
        <div className="mt-7 flex justify-center gap-3">{children}</div>
      </div>
    </div>
  );
}
