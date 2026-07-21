"use client";

import { useFormStatus } from "react-dom";
import { PixelButton } from "@/components/ui/pixel-button";
import type { ComponentProps } from "react";

export function SubmitButton({
  children,
  pendingText,
  ...props
}: ComponentProps<typeof PixelButton> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <PixelButton type="submit" loading={pending} disabled={pending} {...props}>
      {pending ? pendingText ?? "Working…" : children}
    </PixelButton>
  );
}
