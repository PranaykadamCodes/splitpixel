"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function PixelTabs({
  tabs,
  defaultTab,
}: {
  tabs: { key: string; label: string; content: React.ReactNode }[];
  defaultTab?: string;
}) {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.key);

  return (
    <div>
      <div className="flex gap-2 mb-4 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActive(tab.key)}
            className={cn(
              "px-4 py-2 border-2 pixel-notch-sm uppercase text-sm tracking-wide whitespace-nowrap transition-colors cursor-pointer",
              active === tab.key
                ? "bg-[var(--pc-lime)] text-[#10160a] border-[var(--pc-lime-shadow)] pixel-shadow-sm"
                : "bg-[var(--pc-surface)] text-[var(--pc-text-muted)] border-[var(--pc-border)] hover:text-[var(--pc-text)]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.find((t) => t.key === active)?.content}
    </div>
  );
}
