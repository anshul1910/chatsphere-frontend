import { lazy, Suspense, type ReactNode } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { Logo } from "../common/Logo";
import { ThemeToggle } from "../common/ThemeToggle";

// WebGL background (React Bits "Aurora"): loaded only when it will be shown
const Aurora = lazy(() => import("../common/Aurora/Aurora"));

const AURORA_COLORS = ["#c93d2b", "#f2674f", "#7b3fa0"];

interface AuthLayoutProps {
  hero: ReactNode;
  children: ReactNode;
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <Logo size={34} />
      <span className="font-serif text-[26px] leading-none">ChatSphere</span>
    </div>
  );
}

export function AuthLayout({ hero, children }: AuthLayoutProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  return (
    <div className="flex min-h-dvh">
      <section className="relative hidden w-1/2 max-w-3xl shrink-0 flex-col justify-between overflow-hidden bg-panel p-12 text-panel-fg md:flex">
        {isDesktop && (
          <div className="absolute inset-0 opacity-80" aria-hidden="true">
            <Suspense fallback={null}>
              <Aurora
                colorStops={AURORA_COLORS}
                amplitude={1.1}
                blend={0.6}
                speed={0.6}
                height={0.7}
                direction="bottom"
                mouseInteraction={false}
              />
            </Suspense>
          </div>
        )}
        <div className="relative">
          <Brand />
        </div>
        <div className="relative max-w-lg animate-fade-up">{hero}</div>
      </section>

      <main className="flex flex-1 flex-col bg-app px-6 py-5 md:px-10">
        <div className="flex items-center justify-between md:justify-end">
          <div className="text-fg md:hidden">
            <Brand />
          </div>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-8 md:pb-14">
          <div className="w-full max-w-95 animate-pop-in">{children}</div>
        </div>
      </main>
    </div>
  );
}
