import Link from "next/link";
import { Search } from "lucide-react";
import { PixelAvatar } from "@/components/ui/pixel-avatar";
import type { PublicUser } from "@/types";

export function Topbar({ user }: { user: PublicUser }) {
  return (
    <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[var(--pc-bg-elevated)] border-b-2 border-[var(--pc-border)]">
      <Link href="/dashboard" className="flex items-center gap-2">
        <span className="text-xl">🟩</span>
        <span className="font-display text-[10px] text-[var(--pc-lime)]">SPLITPIXEL</span>
      </Link>
      <div className="flex items-center gap-4">
        <Link href="/search" className="text-[var(--pc-text-muted)]">
          <Search className="w-5 h-5" />
        </Link>
        <Link href="/profile">
          <PixelAvatar name={user.name} emoji={user.avatar} size="sm" />
        </Link>
      </div>
    </header>
  );
}
