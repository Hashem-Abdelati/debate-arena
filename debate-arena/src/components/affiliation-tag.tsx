import { AFFILIATION_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function AffiliationTag({ label, className }: { label: string; className?: string }) {
  const colorClass = AFFILIATION_COLORS[label] ?? "bg-zinc-800/50 text-zinc-400 border-zinc-700/50";
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border", colorClass, className)}>
      {label}
    </span>
  );
}
