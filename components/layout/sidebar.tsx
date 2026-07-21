"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { LogOut, Search } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import type { PublicUser } from "@/types";
import { PixelAvatar } from "@/components/ui/pixel-avatar";

export function Sidebar({ user }: { user: PublicUser }) {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 h-screen sticky top-0 border-r-2 border-[var(--pc-border)] bg-[var(--pc-bg-elevated)] p-5">
      <Link href="/dashboard" className="flex items-center gap-2.5 mb-8">
        <span className="text-2xl">🟩</span>
        <span className="font-display text-sm text-[var(--pc-lime)] leading-tight">
          SPLIT
          <br />
          PIXEL
        </span>
      </Link>

      <Link
        href="/search"
        className="flex items-center gap-3 px-3 py-2.5 mb-4 border-2 border-[var(--pc-border)] pixel-notch-sm text-[var(--pc-text-dim)] hover:text-[var(--pc-text)] hover:border-[var(--pc-lime)] text-sm uppercase tracking-wide transition-colors"
      >
        <Search className="w-4 h-4" />
        Search
      </Link>

      <nav className="flex-1 space-y-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 border-2 pixel-notch-sm uppercase text-sm tracking-wide transition-colors",
                active
                  ? "bg-[var(--pc-lime)]/15 border-[var(--pc-lime)] text-[var(--pc-lime)]"
                  : "border-transparent text-[var(--pc-text-muted)] hover:text-[var(--pc-text)] hover:border-[var(--pc-border)]"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t-2 border-[var(--pc-border)] pt-4 mt-4 flex items-center gap-3">
        <PixelAvatar name={user.name} emoji={user.avatar} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm">{user.name}</p>
          <p className="truncate text-xs text-[var(--pc-text-dim)]">{user.email}</p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            title="Log out"
            className="p-2 text-[var(--pc-text-muted)] hover:text-[var(--pc-red)] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </form>
      </div>
    </aside>
  );
}
