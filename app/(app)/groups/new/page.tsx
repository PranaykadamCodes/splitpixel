import { PixelCard } from "@/components/ui/pixel-card";
import { CreateGroupForm } from "@/components/group/create-group-form";

export default function NewGroupPage() {
  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <p className="font-display text-[10px] text-[var(--pc-lime)] mb-2">NEW GROUP</p>
        <h1 className="text-3xl">Start a group</h1>
      </div>
      <PixelCard glow="pink">
        <CreateGroupForm />
      </PixelCard>
    </div>
  );
}
