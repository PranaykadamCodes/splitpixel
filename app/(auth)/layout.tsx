import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="flex items-center gap-2.5 mb-8">
        <span className="text-2xl">🟩</span>
        <span className="font-display text-xs text-[var(--pc-lime)]">SPLITPIXEL</span>
      </Link>
      {children}
    </div>
  );
}
