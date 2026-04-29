import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-luxury-cream">
      <header className="container py-6">
        <Link href="/" className="font-serif text-2xl font-bold">
          GemStones <span className="text-gold">♦</span>
        </Link>
      </header>
      <main className="container flex min-h-[80vh] items-center justify-center">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
