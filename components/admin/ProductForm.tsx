"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageUpload } from "./ImageUpload";
import { productSchema, type ProductInput } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import type { Category, Product } from "@/types";

export function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          comparePrice: product.comparePrice ?? null,
          images: product.images,
          categoryId: product.categoryId,
          stock: product.stock,
          weight: product.weight,
          material: product.material,
          gemstone: product.gemstone,
          carat: product.carat,
          sku: product.sku,
          featured: product.featured,
          published: product.published,
          sizes: product.sizes,
        }
      : {
          name: "",
          slug: "",
          description: "",
          price: 0,
          comparePrice: null,
          images: [],
          categoryId: categories[0]?.id ?? "",
          stock: 0,
          weight: "",
          material: "",
          gemstone: "",
          carat: "",
          sku: "",
          featured: false,
          published: true,
          sizes: [],
        },
  });

  async function submit(data: ProductInput, publish: boolean) {
    setSaving(true);
    try {
      const payload = { ...data, published: publish };
      const res = await fetch(product ? `/api/products/${product.id}` : "/api/products", {
        method: product ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Failed to save");
      toast({ title: product ? "Product updated" : "Product created" });
      router.push("/admin/products");
      router.refresh();
    } catch (e) {
      toast({ title: "Error", description: String(e), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4 rounded-lg border bg-white p-6">
          <Field label="Name" error={form.formState.errors.name?.message}>
            <Input
              {...form.register("name")}
              onBlur={(e) => {
                if (!form.getValues("slug")) form.setValue("slug", slugify(e.target.value));
              }}
            />
          </Field>
          <Field label="Slug" error={form.formState.errors.slug?.message}>
            <Input {...form.register("slug")} />
          </Field>
          <Field label="Description" error={form.formState.errors.description?.message}>
            <Textarea rows={6} {...form.register("description")} />
          </Field>

          <div>
            <Label className="mb-2 block">Images</Label>
            <ImageUpload
              value={form.watch("images")}
              onChange={(urls) => form.setValue("images", urls, { shouldValidate: true })}
            />
            {form.formState.errors.images && (
              <p className="mt-1 text-xs text-destructive">
                At least 1 image required
              </p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Material">
              <Input {...form.register("material")} placeholder="Natural Sapphire, Beryl…" />
            </Field>
            <Field label="Gemstone">
              <Input {...form.register("gemstone")} placeholder="Sapphire, Ruby, Emerald…" />
            </Field>
            <Field label="Carat">
              <Input {...form.register("carat")} placeholder="1.85ct" />
            </Field>
            <Field label="Weight">
              <Input {...form.register("weight")} placeholder="0.37g" />
            </Field>
          </div>

          <Field label="Sizes (comma separated — leave blank for loose stones)">
            <Input
              defaultValue={form.getValues("sizes").join(", ")}
              onBlur={(e) =>
                form.setValue(
                  "sizes",
                  e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                )
              }
            />
          </Field>
        </div>

        <div className="space-y-4">
          <div className="space-y-4 rounded-lg border bg-white p-6">
            <h3 className="font-serif text-lg">Pricing & Inventory</h3>
            <Field label="Price ($)" error={form.formState.errors.price?.message}>
              <Input type="number" step="0.01" {...form.register("price", { valueAsNumber: true })} />
            </Field>
            <Field label="Compare Price ($) — optional">
              <Input
                type="number"
                step="0.01"
                {...form.register("comparePrice", {
                  setValueAs: (v) => (v === "" || v === null ? null : Number(v)),
                })}
              />
            </Field>
            <Field label="Stock" error={form.formState.errors.stock?.message}>
              <Input type="number" {...form.register("stock", { valueAsNumber: true })} />
            </Field>
            <Field label="SKU" error={form.formState.errors.sku?.message}>
              <Input {...form.register("sku")} />
            </Field>
          </div>

          <div className="space-y-4 rounded-lg border bg-white p-6">
            <h3 className="font-serif text-lg">Organization</h3>
            <Field label="Category">
              <Select
                value={form.watch("categoryId")}
                onValueChange={(v) => form.setValue("categoryId", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <div className="flex items-center justify-between">
              <Label htmlFor="featured">Featured</Label>
              <Switch
                id="featured"
                checked={form.watch("featured")}
                onCheckedChange={(v) => form.setValue("featured", v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="published">Published</Label>
              <Switch
                id="published"
                checked={form.watch("published")}
                onCheckedChange={(v) => form.setValue("published", v)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              type="button"
              size="lg"
              onClick={form.handleSubmit((d) => submit(d, true))}
              disabled={saving}
            >
              {saving ? "Saving…" : product ? "Update Product" : "Publish Product"}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={form.handleSubmit((d) => submit(d, false))}
              disabled={saving}
            >
              Save as Draft
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="mb-1 block">{label}</Label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
