"use client";
import { Sidebar } from "@/app/(components)/Sidebar";
import { CategoryBoard } from "@/app/(components)/CategoryBoard";
import { useState } from "react";

export default function Home() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-neutral-900 text-white selection:bg-white selection:text-black">
      <div className="mx-auto max-w-[1400px] p-4 md:p-6">
        <div className="grid grid-cols-[auto_1fr] gap-6">
          <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
          <main>
            <CategoryBoard />
          </main>
        </div>
      </div>
    </div>
  );
}
