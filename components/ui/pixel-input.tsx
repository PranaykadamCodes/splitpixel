import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const PixelInput = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }
>(({ className, label, error, id, ...props }, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-[var(--pc-text-muted)] mb-1.5 text-sm uppercase tracking-wide">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          "w-full bg-[var(--pc-bg-elevated)] border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 text-lg text-[var(--pc-text)] placeholder:text-[var(--pc-text-dim)] outline-none focus:border-[var(--pc-lime)] transition-colors",
          error && "border-[var(--pc-red)]",
          className
        )}
        {...props}
      />
      {error && <p className="text-[var(--pc-red)] text-sm mt-1">{error}</p>}
    </div>
  );
});
PixelInput.displayName = "PixelInput";

export const PixelTextarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }
>(({ className, label, error, id, ...props }, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-[var(--pc-text-muted)] mb-1.5 text-sm uppercase tracking-wide">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        className={cn(
          "w-full bg-[var(--pc-bg-elevated)] border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 text-lg text-[var(--pc-text)] placeholder:text-[var(--pc-text-dim)] outline-none focus:border-[var(--pc-lime)] transition-colors resize-none",
          error && "border-[var(--pc-red)]",
          className
        )}
        {...props}
      />
      {error && <p className="text-[var(--pc-red)] text-sm mt-1">{error}</p>}
    </div>
  );
});
PixelTextarea.displayName = "PixelTextarea";

export const PixelSelect = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }
>(({ className, label, error, id, children, ...props }, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-[var(--pc-text-muted)] mb-1.5 text-sm uppercase tracking-wide">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={cn(
          "w-full bg-[var(--pc-bg-elevated)] border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 text-lg text-[var(--pc-text)] outline-none focus:border-[var(--pc-lime)] transition-colors cursor-pointer",
          error && "border-[var(--pc-red)]",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-[var(--pc-red)] text-sm mt-1">{error}</p>}
    </div>
  );
});
PixelSelect.displayName = "PixelSelect";
