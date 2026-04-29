"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      toast({ title: "Subscribed!", description: "Welcome to the GemStones family." });
      setEmail("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="gradient-gold py-16 text-white">
      <div className="container text-center">
        <p className="mb-2 text-sm uppercase tracking-[0.3em]">Stay in the Know</p>
        <h2 className="font-serif text-3xl md:text-4xl font-bold">Join Our Exclusive List</h2>
        <p className="mx-auto mt-2 max-w-md">Be the first to discover new collections and receive private offers.</p>
        <form onSubmit={submit} className="mx-auto mt-6 flex max-w-md gap-2">
          <Input
            type="email"
            required
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
          />
          <Button type="submit" variant="secondary" disabled={loading}>
            {loading ? "…" : "Subscribe"}
          </Button>
        </form>
      </div>
    </section>
  );
}
