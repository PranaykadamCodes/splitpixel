"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { registerAction, type ActionState } from "@/actions/auth";
import { PixelInput } from "@/components/ui/pixel-input";
import { SubmitButton } from "@/components/shared/submit-button";

const initialState: ActionState = {};

export function RegisterForm() {
  const router = useRouter();
  const [state, formAction] = useActionState(registerAction, initialState);

  useEffect(() => {
    if (state.success) router.push("/dashboard");
  }, [state.success, router]);

  return (
    <form action={formAction} className="space-y-4">
      <PixelInput id="name" name="name" label="Name" placeholder="Pranay Kumar" required />
      <PixelInput
        id="email"
        name="email"
        type="email"
        label="Email"
        placeholder="you@example.com"
        required
      />
      <PixelInput
        id="password"
        name="password"
        type="password"
        label="Password"
        placeholder="At least 6 characters"
        required
        minLength={6}
      />
      {state.error && (
        <p className="text-[var(--pc-red)] text-sm">{state.error}</p>
      )}
      <SubmitButton fullWidth pendingText="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}
