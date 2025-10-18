"use client";
import { clsx } from "clsx";

export function RatingDots({ value, onChange }: { value?: number; onChange: (v: number) => void }) {
  const current = value ?? 0;
  return (
    <div className="flex gap-1">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
        <button
          key={num}
          onClick={() => onChange(num)}
          className={clsx(
            "size-6 rounded-full border border-white/20 hover:scale-105 transition",
            num <= current ? "bg-white/90 text-black" : "bg-white/5 text-white/60"
          )}
          aria-label={`Rate ${num}`}
        >
          {num}
        </button>
      ))}
    </div>
  );
}
