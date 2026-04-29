import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "@/components/ui/toaster";
import { auth } from "@/lib/auth";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GemStones — Natural Sapphires, Rubies & Fine Coloured Stones.",
    template: "%s | GemStones",
  },
  description:
    "Discover natural sapphires, rubies, emeralds, aquamarines, iolites, hessonite garnets and other fine gemstones — certified, ethically sourced.",
  keywords: ["sapphire", "ruby", "emerald", "aquamarine", "iolite", "hessonite", "gemstones"],
  openGraph: {
    title: "GemStones — Fine Natural Gemstones",
    description: "Natural sapphires, rubies, emeralds and rare coloured stones.",
    type: "website",
    locale: "en_US",
    siteName: "GemStones",
  },
  twitter: { card: "summary_large_image", title: "GemStones", description: "Timeless Beauty. Extraordinary Diamonds." },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        <SessionProvider session={session}>
          {children}
          <Toaster />
        </SessionProvider>
      </body>
    </html>
  );
}
