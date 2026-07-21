import { forwardRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type Variant = "lime" | "pink" | "cyan" | "amber" | "red" | "ghost" | "surface";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  lime: "bg-[var(--pc-lime)] text-[#10160a] pixel-shadow-lime border-[var(--pc-lime-shadow)]",
  pink: "bg-[var(--pc-pink)] text-[#1c0a16] pixel-shadow-pink border-[var(--pc-pink-shadow)]",
  cyan: "bg-[var(--pc-cyan)] text-[#08161a] pixel-shadow-cyan border-[var(--pc-cyan-shadow)]",
  amber: "bg-[var(--pc-amber)] text-[#1a1206] pixel-shadow-amber border-[var(--pc-amber-shadow)]",
  red: "bg-[var(--pc-red)] text-[#1a0808] pixel-shadow-red border-[var(--pc-red-shadow)]",
  surface:
    "bg-[var(--pc-surface-2)] text-[var(--pc-text)] pixel-shadow-sm border-[var(--pc-border-strong)]",
  ghost:
    "bg-transparent text-[var(--pc-text-muted)] border-transparent hover:text-[var(--pc-text)]",
};

const sizeClasses: Record<Size, string> = {
  sm: "px-3 py-1.5 text-sm gap-1.5",
  md: "px-4 py-2.5 text-base gap-2",
  lg: "px-6 py-3 text-lg gap-2.5",
};

type BaseProps = {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
  children?: React.ReactNode;
};

type ButtonProps = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type LinkProps = BaseProps & { href: string } & Omit<
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    "href"
  >;

export const PixelButton = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "lime",
      size = "md",
      loading,
      fullWidth,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "font-body uppercase tracking-wide inline-flex items-center justify-center border-2 pixel-notch-sm pixel-press cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
PixelButton.displayName = "PixelButton";

export function PixelLinkButton({
  variant = "lime",
  size = "md",
  fullWidth,
  className,
  children,
  href,
  ...props
}: LinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "font-body uppercase tracking-wide inline-flex items-center justify-center border-2 pixel-notch-sm pixel-press cursor-pointer select-none",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {children}
    </Link>
  );
}
