"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Category } from "@/types";

const MATERIALS = ["Gold", "Silver", "Platinum", "Rose Gold"];
const GEMSTONES = ["Diamond", "Ruby", "Emerald", "Sapphire", "Pearl"];

export function CategoryFilter({
  categories,
  selectedCategory,
}: {
  categories: Category[];
  selectedCategory?: string;
}) {
  const router = useRouter();
  const params = useSearchParams();

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(params.toString());
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
      next.delete("page");
      router.push(`?${next.toString()}`, { scroll: false });
    },
    [params, router]
  );

  const toggleMulti = (key: "material" | "gemstone", value: string) => {
    const current = (params.get(key) ?? "").split(",").filter(Boolean);
    const has = current.includes(value);
    const next = has ? current.filter((v) => v !== value) : [...current, value];
    updateParam(key, next.length ? next.join(",") : null);
  };

  const selectedMaterials = (params.get("material") ?? "").split(",").filter(Boolean);
  const selectedGemstones = (params.get("gemstone") ?? "").split(",").filter(Boolean);
  const maxPrice = Number(params.get("maxPrice") ?? 30000);

  return (
    <aside className="sticky top-20 w-full space-y-6 rounded-lg border bg-white p-6">
      <div>
        <h3 className="mb-3 font-serif text-lg">Category</h3>
        <ul className="space-y-2 text-sm">
          <li>
            <button
              onClick={() => updateParam("category", null)}
              className={!selectedCategory ? "font-semibold text-gold" : "hover:text-gold"}
            >
              All Jewelry
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => updateParam("category", c.slug)}
                className={selectedCategory === c.slug ? "font-semibold text-gold" : "hover:text-gold"}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 font-serif text-lg">Max Price</h3>
        <Slider
          min={100}
          max={30000}
          step={100}
          value={[maxPrice]}
          onValueChange={(v) => updateParam("maxPrice", String(v[0]))}
        />
        <p className="mt-2 text-sm text-muted-foreground">Up to ${maxPrice.toLocaleString()}</p>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 font-serif text-lg">Material</h3>
        <div className="space-y-2">
          {MATERIALS.map((m) => (
            <div key={m} className="flex items-center gap-2">
              <Checkbox
                id={`mat-${m}`}
                checked={selectedMaterials.includes(m)}
                onCheckedChange={() => toggleMulti("material", m)}
              />
              <Label htmlFor={`mat-${m}`} className="cursor-pointer text-sm font-normal">
                {m}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 font-serif text-lg">Gemstone</h3>
        <div className="space-y-2">
          {GEMSTONES.map((g) => (
            <div key={g} className="flex items-center gap-2">
              <Checkbox
                id={`gem-${g}`}
                checked={selectedGemstones.includes(g)}
                onCheckedChange={() => toggleMulti("gemstone", g)}
              />
              <Label htmlFor={`gem-${g}`} className="cursor-pointer text-sm font-normal">
                {g}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <Button variant="outline" className="w-full" onClick={() => router.push("/products")}>
        Clear Filters
      </Button>
    </aside>
  );
}
