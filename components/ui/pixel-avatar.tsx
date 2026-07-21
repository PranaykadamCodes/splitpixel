import { cn } from "@/lib/utils";
import { initials } from "@/lib/utils";

const sizeMap = {
  sm: "w-8 h-8 text-sm",
  md: "w-11 h-11 text-lg",
  lg: "w-16 h-16 text-2xl",
};

export function PixelAvatar({
  name,
  emoji,
  size = "md",
  className,
}: {
  name: string;
  emoji?: string | null;
  size?: keyof typeof sizeMap;
  className?: string;
}) {
  return (
    <div
      title={name}
      className={cn(
        "flex items-center justify-center bg-[var(--pc-surface-2)] border-2 border-[var(--pc-border-strong)] pixel-notch-sm shrink-0 font-display",
        sizeMap[size],
        className
      )}
    >
      <span className={size === "lg" ? "text-3xl" : "text-base"}>
        {emoji || initials(name)}
      </span>
    </div>
  );
}
