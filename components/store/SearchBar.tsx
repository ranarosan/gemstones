"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

export function SearchBar({ onSelect }: { onSelect?: () => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products?search=${encodeURIComponent(q)}&pageSize=6`);
        const data = await res.json();
        setResults(data.products ?? []);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          autoFocus
          placeholder="Search sapphires, rubies, emeralds…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="pl-10"
        />
      </div>
      {q.length >= 2 && (
        <div className="mt-4 space-y-2">
          {loading && <p className="text-sm text-muted-foreground">Searching…</p>}
          {!loading && results.length === 0 && (
            <p className="text-sm text-muted-foreground">No results for "{q}"</p>
          )}
          {results.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              onClick={onSelect}
              className="flex gap-3 rounded-md p-2 hover:bg-muted"
            >
              <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded">
                <Image src={p.images[0]} alt={p.name} fill className="object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium">{p.name}</p>
                <p className="text-sm text-gold">{formatPrice(p.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
