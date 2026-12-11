import { cn } from "@/lib/utils";

export function Logo({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <img
      src="/favicon.png"
      alt="Academy Guards emblem"
      width={64}
      height={64}
      {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
      className={cn("h-12 w-auto", className)}
    />
  );
}
