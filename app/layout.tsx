import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { Providers } from "@/app/providers";

export const metadata: Metadata = {
  title: "SplitPixel — split bills, not friendships",
  description:
    "A simple, playful expense splitter for friends, roommates, and trips. Track who paid, who owes, and settle up.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d0b17",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  const themeClass = user?.theme === "light" ? "theme-light" : "";

  return (
    <html lang="en" className={`h-full antialiased ${themeClass}`}>
      <body className="min-h-full flex flex-col scanlines">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
