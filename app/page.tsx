import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PixelLinkButton } from "@/components/ui/pixel-button";
import { PixelCard } from "@/components/ui/pixel-card";
import { PixelBadge } from "@/components/ui/pixel-badge";

export default async function LandingPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="flex-1 flex flex-col">
      <header className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">🟩</span>
          <span className="font-display text-xs text-[var(--pc-lime)]">SPLITPIXEL</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-[var(--pc-text-muted)] hover:text-[var(--pc-text)] uppercase text-sm tracking-wide"
          >
            Log in
          </Link>
          <PixelLinkButton href="/register" size="sm">
            Sign up free
          </PixelLinkButton>
        </div>
      </header>

      <section className="max-w-6xl mx-auto w-full px-6 pt-10 pb-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <PixelBadge tone="pink" className="mb-5">
            Level up your group expenses
          </PixelBadge>
          <h1 className="font-display text-3xl md:text-4xl leading-relaxed mb-6">
            SPLIT <span className="text-[var(--pc-lime)]">BILLS</span>,
            <br />
            NOT <span className="text-[var(--pc-pink)]">FRIENDSHIPS</span>.
          </h1>
          <p className="text-xl text-[var(--pc-text-muted)] mb-8 max-w-md">
            Track shared expenses with roommates, trips, and squads. SplitPixel
            figures out who owes who — no spreadsheets, no awkward math.
          </p>
          <div className="flex flex-wrap gap-4">
            <PixelLinkButton href="/register" size="lg">
              Start splitting →
            </PixelLinkButton>
            <PixelLinkButton href="/login" variant="surface" size="lg">
              I have an account
            </PixelLinkButton>
          </div>
        </div>

        <PixelCard glow="lime" className="font-body">
          <p className="font-display text-[10px] text-[var(--pc-lime)] mb-4">
            GOA TRIP — BALANCES
          </p>
          <div className="space-y-3">
            {[
              { name: "Rahul", emoji: "🦊", text: "owes Pranay", amount: "₹350", tone: "red" },
              { name: "Sneha", emoji: "🐼", text: "owes Rahul", amount: "₹120", tone: "amber" },
              { name: "Aman", emoji: "🐵", text: "is all settled", amount: "✓", tone: "lime" },
            ].map((row) => (
              <div
                key={row.name}
                className="flex items-center justify-between border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 bg-[var(--pc-bg-elevated)]"
              >
                <span>
                  {row.emoji} {row.name} <span className="text-[var(--pc-text-dim)]">{row.text}</span>
                </span>
                <span
                  className={
                    row.tone === "red"
                      ? "text-[var(--pc-red)]"
                      : row.tone === "amber"
                      ? "text-[var(--pc-amber)]"
                      : "text-[var(--pc-lime)]"
                  }
                >
                  {row.amount}
                </span>
              </div>
            ))}
          </div>
        </PixelCard>
      </section>

      <section className="max-w-6xl mx-auto w-full px-6 pb-24 grid sm:grid-cols-3 gap-6">
        {[
          {
            emoji: "🧾",
            title: "Add expenses fast",
            body: "Log who paid and split it equally or by exact amounts.",
          },
          {
            emoji: "⚖️",
            title: "Auto balances",
            body: "SplitPixel does the math and simplifies who pays who.",
          },
          {
            emoji: "🎉",
            title: "Groups for everything",
            body: "Trips, flatmates, office lunches — organize it your way.",
          },
        ].map((f) => (
          <PixelCard key={f.title}>
            <div className="text-3xl mb-3">{f.emoji}</div>
            <h3 className="text-xl mb-1.5">{f.title}</h3>
            <p className="text-[var(--pc-text-muted)]">{f.body}</p>
          </PixelCard>
        ))}
      </section>
    </div>
  );
}
