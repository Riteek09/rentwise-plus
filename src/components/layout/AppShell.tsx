import { ReactNode } from "react";
import { TopNav } from "./TopNav";

export const AppShell = ({ children, fullBleed = false }: { children: ReactNode; fullBleed?: boolean }) => (
  <div className="min-h-dvh bg-background flex flex-col">
    <TopNav />
    <main className={fullBleed ? "flex-1" : "flex-1 max-w-[1440px] w-full mx-auto px-6 py-8"}>
      {children}
    </main>
  </div>
);
