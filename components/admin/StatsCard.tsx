import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatsCard({
  label,
  value,
  change,
  icon: Icon,
  accent = "gold",
}: {
  label: string;
  value: string | number;
  change?: string;
  icon: LucideIcon;
  accent?: "gold" | "blue" | "green" | "red";
}) {
  const accentColor = {
    gold: "bg-gold/10 text-gold",
    blue: "bg-blue-500/10 text-blue-600",
    green: "bg-green-500/10 text-green-600",
    red: "bg-red-500/10 text-red-600",
  }[accent];

  return (
    <Card>
      <CardContent className="flex items-start justify-between p-6">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 font-serif text-3xl font-bold">{value}</p>
          {change && <p className="mt-1 text-xs text-green-600">{change}</p>}
        </div>
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-full", accentColor)}>
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}
