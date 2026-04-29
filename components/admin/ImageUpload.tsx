"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

export function ImageUpload({
  value,
  onChange,
  max = 6,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
}) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    const arr = Array.from(files).slice(0, max - value.length);
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of arr) {
        const reader = new FileReader();
        const dataUrl: string = await new Promise((resolve, reject) => {
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ file: dataUrl }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Upload failed");
        uploaded.push(data.url);
      }
      onChange([...value, ...uploaded]);
      toast({ title: `${uploaded.length} image(s) uploaded` });
    } catch (e) {
      toast({ title: "Upload failed", description: String(e), variant: "destructive" });
    } finally {
      setUploading(false);
    }
  }

  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }

  function move(idx: number, dir: -1 | 1) {
    const next = [...value];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j], next[idx]];
    onChange(next);
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 text-center transition-colors",
          dragOver ? "border-gold bg-gold/5" : "border-input"
        )}
      >
        <Upload className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm">Drag & drop or click to upload</p>
        <p className="text-xs text-muted-foreground">PNG, JPG up to 5MB · {value.length}/{max} images</p>
        <input
          type="file"
          accept="image/*"
          multiple
          id="image-upload"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={uploading || value.length >= max}
        />
        <label htmlFor="image-upload">
          <Button type="button" variant="outline" disabled={uploading || value.length >= max} asChild>
            <span>{uploading ? "Uploading…" : "Choose Files"}</span>
          </Button>
        </label>
      </div>

      {value.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-6">
          {value.map((url, i) => (
            <div key={url} className="group relative aspect-square overflow-hidden rounded-md border">
              <Image src={url} alt="" fill className="object-cover" sizes="150px" />
              <button
                type="button"
                onClick={() => remove(i)}
                className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
              <div className="absolute bottom-1 right-1 flex gap-1">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  className="rounded bg-black/70 px-1.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  className="rounded bg-black/70 px-1.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  →
                </button>
              </div>
              {i === 0 && (
                <span className="absolute left-1 top-1 rounded bg-gold px-1.5 py-0.5 text-[10px] text-white">
                  Main
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
