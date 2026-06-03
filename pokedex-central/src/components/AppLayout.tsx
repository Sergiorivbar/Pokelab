import { ReactNode } from "react";
import Navbar from "./Navbar";
import { SlowpokeAssistant } from "./SlowpokeAssistant";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16 overflow-x-hidden">
        {children}
      </main>
      <SlowpokeAssistant />
    </div>
  );
}
