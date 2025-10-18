import { ReactNode } from "react";

export function GlassPanel({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={
        "backdrop-blur-md bg-white/5 border border-white/10 rounded-xl shadow-xl " +
        "transition-colors " +
        className
      }
    >
      {children}
    </div>
  );
}
