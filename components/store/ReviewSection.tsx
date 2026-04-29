"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import type { Review } from "@/types";

export function ReviewSection({
  productId,
  reviews,
}: {
  productId: string;
  reviews: Review[];
}) {
  const { data: session } = useSession();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [localReviews, setLocalReviews] = useState(reviews);

  const avg =
    localReviews.length > 0
      ? localReviews.reduce((s, r) => s + r.rating, 0) / localReviews.length
      : 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title, comment }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed");
      const { review } = await res.json();
      setLocalReviews((r) => [review, ...r]);
      setComment("");
      setTitle("");
      toast({ title: "Review submitted" });
    } catch (e) {
      toast({ title: "Error", description: String(e), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container py-16">
      <h2 className="font-serif text-3xl font-bold">Customer Reviews</h2>
      <div className="mt-2 flex items-center gap-2">
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              className={`h-5 w-5 ${n <= Math.round(avg) ? "fill-gold text-gold" : "text-muted-foreground"}`}
            />
          ))}
        </div>
        <span className="text-sm text-muted-foreground">
          {avg.toFixed(1)} out of 5 · {localReviews.length} reviews
        </span>
      </div>

      {session?.user && (
        <form onSubmit={submit} className="mt-8 max-w-xl rounded-lg border bg-white p-6">
          <h3 className="mb-3 font-serif text-lg">Write a Review</h3>
          <div className="mb-3 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className="p-1"
                aria-label={`${n} stars`}
              >
                <Star className={`h-6 w-6 ${n <= rating ? "fill-gold text-gold" : "text-muted-foreground"}`} />
              </button>
            ))}
          </div>
          <Input
            placeholder="Review title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mb-3"
          />
          <Textarea
            required
            placeholder="Share your experience with this product…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            minLength={5}
          />
          <Button type="submit" className="mt-3" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit Review"}
          </Button>
        </form>
      )}

      <div className="mt-8 space-y-6">
        {localReviews.length === 0 && (
          <p className="text-muted-foreground">Be the first to review this product.</p>
        )}
        {localReviews.map((r) => (
          <div key={r.id} className="rounded-lg border bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{r.user?.name ?? "Anonymous"}</p>
                <p className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</p>
              </div>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-4 w-4 ${n <= r.rating ? "fill-gold text-gold" : "text-muted-foreground"}`}
                  />
                ))}
              </div>
            </div>
            {r.title && <p className="mt-2 font-serif text-lg">{r.title}</p>}
            <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
