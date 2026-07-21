"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { loginAction, type ActionState } from "@/actions/auth";
import { PixelInput } from "@/components/ui/pixel-input";
import { SubmitButton } from "@/components/shared/submit-button";

const initialState: ActionState = {};

export function LoginForm() {
  const router = useRouter();
  const [state, formAction] = useActionState(loginAction, initialState);

  useEffect(() => {
    if (state.success) router.push("/dashboard");
  }, [state.success, router]);

  return (
    <form action={formAction} className="space-y-4">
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
        placeholder="••••••••"
        required
      />
      {state.error && (
        <p className="text-[var(--pc-red)] text-sm">{state.error}</p>
      )}
      <SubmitButton fullWidth pendingText="Logging in…">
        Log in
      </SubmitButton>
    </form>
  );
}
