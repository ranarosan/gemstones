import Link from "next/link";
import { Facebook, Instagram, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-luxury-black text-white">
      <div className="container grid gap-10 py-16 md:grid-cols-4">
        <div>
          <h3 className="font-serif text-xl font-bold">
            GemStones <span className="text-gold">♦</span>
          </h3>
          <p className="mt-3 text-sm text-white/70">
            Timeless Beauty. Extraordinary Diamonds. Crafting luxury jewelry since 1892.
          </p>
          <div className="mt-6 flex gap-3">
            <Link href="#" className="text-white/70 hover:text-gold"><Instagram className="h-5 w-5" /></Link>
            <Link href="#" className="text-white/70 hover:text-gold"><Facebook className="h-5 w-5" /></Link>
            <Link href="#" className="text-white/70 hover:text-gold"><Twitter className="h-5 w-5" /></Link>
          </div>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">Shop</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link href="/products" className="hover:text-gold">All Gemstones</Link></li>
            <li><Link href="/categories/sapphire" className="hover:text-gold">Sapphire</Link></li>
            <li><Link href="/categories/ruby" className="hover:text-gold">Ruby</Link></li>
            <li><Link href="/categories/emerald" className="hover:text-gold">Emerald</Link></li>
            <li><Link href="/categories/aquamarine" className="hover:text-gold">Aquamarine</Link></li>
            <li><Link href="/categories/hessonite" className="hover:text-gold">Hessonite</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">Company</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link href="#" className="hover:text-gold">About</Link></li>
            <li><Link href="#" className="hover:text-gold">FAQ</Link></li>
            <li><Link href="#" className="hover:text-gold">Shipping</Link></li>
            <li><Link href="#" className="hover:text-gold">Returns</Link></li>
            <li><Link href="#" className="hover:text-gold">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">Newsletter</h4>
          <p className="mb-3 text-sm text-white/70">Receive exclusive offers and new collections.</p>
          <form className="flex gap-2">
            <input
              type="email"
              placeholder="Your email"
              className="flex-1 rounded-md border border-white/20 bg-white/5 px-3 py-2 text-sm placeholder:text-white/40 focus:border-gold focus:outline-none"
            />
            <button type="submit" className="rounded-md bg-gold px-4 py-2 text-sm font-medium hover:bg-gold-dark">
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col items-center justify-between py-6 text-sm text-white/50 md:flex-row">
          <p>© {new Date().getFullYear()} GemStones. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="#" className="hover:text-gold">Privacy</Link>
            <Link href="#" className="hover:text-gold">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
