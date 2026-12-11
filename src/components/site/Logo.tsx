import shield from "@/assets/academy-guards-shield.png.asset.json";
import { cn } from "@/lib/utils";

// The supplied shield is 4:5-ish; always size by height and keep width auto to preserve proportions.
export function Logo({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <img
      src={shield.url}
      alt="Academy Guards emblem"
      width={520}
      height={640}
      {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
      className={cn("h-12 w-auto", className)}
    />
  );
}
