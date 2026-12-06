import type { ReactNode } from "react";
import { Logo } from "../common/Logo";
import { ThemeToggle } from "../common/ThemeToggle";

interface AuthLayoutProps {
  hero: ReactNode;
  children: ReactNode;
}

const features = [
  "Direct messages and group chats",
  "Typing indicators and read receipts",
  "See who is online",
];

export function AuthLayout({ hero, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <section className="flex flex-col justify-between gap-10 bg-panel p-6 text-panel-fg md:w-[44%] md:shrink-0 md:px-14 md:py-10">
        <div className="flex items-center gap-3">
          <Logo size={36} inverse />
          <span className="text-xl font-semibold">ChatSphere</span>
        </div>

        <div className="max-w-md animate-fade-up">{hero}</div>

        <ul className="hidden text-[15px] text-panel-fg-2 md:block">
          {features.map((feature) => (
            <li key={feature} className="border-t border-panel-line py-3">
              {feature}
            </li>
          ))}
        </ul>
      </section>

      <main className="flex flex-1 flex-col bg-surface px-6 py-6 md:px-10">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-6 md:pb-12">
          <div className="w-full max-w-95 animate-pop-in">{children}</div>
        </div>
      </main>
    </div>
  );
}
