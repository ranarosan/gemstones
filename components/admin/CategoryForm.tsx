"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "./ImageUpload";
import { categorySchema, type CategoryInput } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import type { Category } from "@/types";

export function CategoryForm({
  category,
  onClose,
}: {
  category?: Category | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      image: category?.image ?? "",
      order: category?.order ?? 0,
    },
  });

  async function submit(data: CategoryInput) {
    setSaving(true);
    try {
      const res = await fetch(
        category ? `/api/categories/${category.id}` : "/api/categories",
        {
          method: category ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      );
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed");
      toast({ title: category ? "Category updated" : "Category created" });
      router.refresh();
      onClose();
    } catch (e) {
      toast({ title: "Error", description: String(e), variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
      <div>
        <Label>Name</Label>
        <Input
          {...form.register("name")}
          onBlur={(e) => {
            if (!form.getValues("slug")) form.setValue("slug", slugify(e.target.value));
          }}
        />
      </div>
      <div>
        <Label>Slug</Label>
        <Input {...form.register("slug")} />
      </div>
      <div>
        <Label>Description</Label>
        <Textarea {...form.register("description")} />
      </div>
      <div>
        <Label>Order</Label>
        <Input type="number" {...form.register("order", { valueAsNumber: true })} />
      </div>
      <div>
        <Label>Image</Label>
        <ImageUpload
          value={form.watch("image") ? [form.watch("image")!] : []}
          onChange={(urls) => form.setValue("image", urls[0] ?? "")}
          max={1}
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : category ? "Update" : "Create"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
