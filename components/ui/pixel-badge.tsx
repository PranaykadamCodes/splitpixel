import { cn } from "@/lib/utils";

type Tone = "lime" | "pink" | "cyan" | "amber" | "red" | "muted";

const toneClasses: Record<Tone, string> = {
  lime: "bg-[var(--pc-lime)]/15 text-[var(--pc-lime)] border-[var(--pc-lime)]/40",
  pink: "bg-[var(--pc-pink)]/15 text-[var(--pc-pink)] border-[var(--pc-pink)]/40",
  cyan: "bg-[var(--pc-cyan)]/15 text-[var(--pc-cyan)] border-[var(--pc-cyan)]/40",
  amber: "bg-[var(--pc-amber)]/15 text-[var(--pc-amber)] border-[var(--pc-amber)]/40",
  red: "bg-[var(--pc-red)]/15 text-[var(--pc-red)] border-[var(--pc-red)]/40",
  muted: "bg-[var(--pc-surface-2)] text-[var(--pc-text-muted)] border-[var(--pc-border)]",
};

export function PixelBadge({
  tone = "muted",
  children,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 border-2 pixel-notch-sm text-sm uppercase tracking-wide",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
