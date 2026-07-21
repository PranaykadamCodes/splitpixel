import Link from "next/link";
import { PixelCard } from "@/components/ui/pixel-card";
import { RegisterForm } from "@/components/shared/register-form";

export default function RegisterPage() {
  return (
    <PixelCard className="w-full max-w-sm" glow="pink">
      <h1 className="text-2xl mb-1">Create your account</h1>
      <p className="text-[var(--pc-text-muted)] mb-6">
        Takes about 10 seconds. No credit card, no OTP.
      </p>
      <RegisterForm />
      <p className="text-center text-[var(--pc-text-muted)] mt-5">
        Already have an account?{" "}
        <Link href="/login" className="text-[var(--pc-lime)]">
          Log in
        </Link>
      </p>
    </PixelCard>
  );
}
