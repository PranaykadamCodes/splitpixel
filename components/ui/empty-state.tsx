import { cn } from "@/lib/utils";

export function EmptyState({
  emoji,
  title,
  description,
  action,
  className,
}: {
  emoji: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center py-14 px-6 border-2 border-dashed border-[var(--pc-border)] pixel-notch",
        className
      )}
    >
      <div className="text-5xl mb-4 animate-bounce" style={{ animationDuration: "2.4s" }}>
        {emoji}
      </div>
      <h3 className="text-2xl mb-1.5">{title}</h3>
      {description && (
        <p className="text-[var(--pc-text-muted)] max-w-sm mb-5">{description}</p>
      )}
      {action}
    </div>
  );
}
