import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse bg-[var(--pc-surface-2)] border-2 border-[var(--pc-border)] pixel-notch-sm",
        className
      )}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-[var(--pc-surface)] border-2 border-[var(--pc-border-strong)] pixel-notch pixel-shadow p-5 space-y-3">
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-full" />
    </div>
  );
}
