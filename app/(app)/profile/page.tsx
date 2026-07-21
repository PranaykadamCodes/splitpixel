import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PixelCard } from "@/components/ui/pixel-card";
import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { ProfileForm } from "@/components/shared/profile-form";
import { formatDate } from "@/lib/utils";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <p className="font-display text-[10px] text-[var(--pc-lime)] mb-2">PROFILE</p>
        <h1 className="text-3xl">Your profile</h1>
      </div>

      <PixelCard glow="pink" className="flex items-center gap-4">
        <PixelAvatar name={user.name} emoji={user.avatar} size="lg" />
        <div>
          <p className="text-xl">{user.name}</p>
          <p className="text-[var(--pc-text-dim)]">{user.email}</p>
          <p className="text-[var(--pc-text-dim)] text-sm">Joined {formatDate(user.createdAt)}</p>
        </div>
      </PixelCard>

      <PixelCard>
        <ProfileForm user={user} />
      </PixelCard>
    </div>
  );
}
