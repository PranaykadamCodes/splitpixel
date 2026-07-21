import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PixelCard, PixelCardHeader } from "@/components/ui/pixel-card";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { PixelButton } from "@/components/ui/pixel-button";
import { logoutAction } from "@/actions/auth";
import Link from "next/link";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <p className="font-display text-[10px] text-[var(--pc-lime)] mb-2">SETTINGS</p>
        <h1 className="text-3xl">Settings</h1>
      </div>

      <PixelCard>
        <PixelCardHeader eyebrow="APPEARANCE" title="Theme" />
        <ThemeToggle currentTheme={user.theme} />
      </PixelCard>

      <PixelCard>
        <PixelCardHeader eyebrow="ACCOUNT" title="Profile" />
        <p className="text-[var(--pc-text-muted)] mb-4">
          Update your name and avatar from your profile page.
        </p>
        <Link href="/profile">
          <PixelButton variant="surface">Go to profile</PixelButton>
        </Link>
      </PixelCard>

      <PixelCard glow="red">
        <PixelCardHeader eyebrow="DANGER ZONE" title="Log out" />
        <p className="text-[var(--pc-text-muted)] mb-4">
          You'll need to log back in with your email and password.
        </p>
        <form action={logoutAction}>
          <PixelButton variant="red" type="submit">
            Log out
          </PixelButton>
        </form>
      </PixelCard>
    </div>
  );
}
