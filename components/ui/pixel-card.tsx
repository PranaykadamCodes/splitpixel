import { cn } from "@/lib/utils";

export function PixelCard({
  className,
  children,
  glow,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { glow?: "lime" | "pink" | "cyan" | "amber" | "red" }) {
  return (
    <div
      className={cn(
        "bg-[var(--pc-surface)] border-2 border-[var(--pc-border-strong)] pixel-notch p-5",
        glow ? `pixel-shadow-${glow}` : "pixel-shadow",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function PixelCardHeader({
  title,
  eyebrow,
  action,
}: {
  title: React.ReactNode;
  eyebrow?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 mb-4">
      <div>
        {eyebrow && (
          <p className="font-display text-[10px] text-[var(--pc-lime)] mb-2 tracking-wider">
            {eyebrow}
          </p>
        )}
        <h3 className="text-2xl">{title}</h3>
      </div>
      {action}
    </div>
  );
}
