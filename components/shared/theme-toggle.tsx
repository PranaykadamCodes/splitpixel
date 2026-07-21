"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sun, Moon } from "lucide-react";
import { updateThemeAction } from "@/actions/profile";
import { cn } from "@/lib/utils";

export function ThemeToggle({ currentTheme }: { currentTheme: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function setTheme(theme: "dark" | "light") {
    startTransition(async () => {
      await updateThemeAction(theme);
      document.documentElement.classList.toggle("theme-light", theme === "light");
      router.refresh();
    });
  }

  return (
    <div className="flex gap-2">
      <button
        disabled={isPending}
        onClick={() => setTheme("dark")}
        className={cn(
          "flex items-center gap-2 px-4 py-2.5 border-2 pixel-notch-sm uppercase text-sm transition-colors cursor-pointer",
          currentTheme !== "light"
            ? "bg-[var(--pc-lime)]/15 border-[var(--pc-lime)] text-[var(--pc-lime)]"
            : "border-[var(--pc-border)] text-[var(--pc-text-muted)]"
        )}
      >
        <Moon className="w-4 h-4" /> Dark
      </button>
      <button
        disabled={isPending}
        onClick={() => setTheme("light")}
        className={cn(
          "flex items-center gap-2 px-4 py-2.5 border-2 pixel-notch-sm uppercase text-sm transition-colors cursor-pointer",
          currentTheme === "light"
            ? "bg-[var(--pc-lime)]/15 border-[var(--pc-lime)] text-[var(--pc-lime)]"
            : "border-[var(--pc-border)] text-[var(--pc-text-muted)]"
        )}
      >
        <Sun className="w-4 h-4" /> Light
      </button>
    </div>
  );
}
