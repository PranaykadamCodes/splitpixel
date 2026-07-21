import Link from "next/link";
import { PixelLinkButton } from "@/components/ui/pixel-button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <p className="font-display text-4xl text-[var(--pc-pink)] mb-4">404</p>
      <div className="text-6xl mb-4">🕹️</div>
      <h1 className="text-2xl mb-2">Lost in the pixels</h1>
      <p className="text-[var(--pc-text-muted)] mb-6 max-w-sm">
        This page doesn't exist, or maybe it got split between too many people.
      </p>
      <div className="flex gap-3">
        <PixelLinkButton href="/dashboard">Back to dashboard</PixelLinkButton>
        <PixelLinkButton href="/" variant="surface">
          Home
        </PixelLinkButton>
      </div>
      <Link href="/" className="sr-only">
        Home
      </Link>
    </div>
  );
}
