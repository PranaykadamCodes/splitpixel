import Link from "next/link";
import { PixelCard } from "@/components/ui/pixel-card";
import { LoginForm } from "@/components/shared/login-form";

export default function LoginPage() {
  return (
    <PixelCard className="w-full max-w-sm" glow="lime">
      <h1 className="text-2xl mb-1">Welcome back</h1>
      <p className="text-[var(--pc-text-muted)] mb-6">Log in to see your balances.</p>
      <LoginForm />
      <p className="text-center text-[var(--pc-text-muted)] mt-5">
        New here?{" "}
        <Link href="/register" className="text-[var(--pc-lime)]">
          Create an account
        </Link>
      </p>
    </PixelCard>
  );
}
