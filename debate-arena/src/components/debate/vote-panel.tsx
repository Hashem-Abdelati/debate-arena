"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

type Side = "PRO" | "CON";

export function VotePanel({
  roomId,
  onVoted,
  hasVoted: initialHasVoted,
}: {
  roomId: string;
  onVoted: () => void;
  hasVoted: boolean;
}) {
  const [votes, setVotes] = useState<{ persuasiveSide?: Side; evidenceSide?: Side; respectfulSide?: Side }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(initialHasVoted);

  const allSelected = votes.persuasiveSide && votes.evidenceSide && votes.respectfulSide;

  const handleSubmit = async () => {
    if (!allSelected) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/debates/${roomId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(votes),
      });
      if (res.ok) {
        setSubmitted(true);
        onVoted();
      }
    } finally { setSubmitting(false); }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 p-6 rounded-xl border border-white/5 bg-white/[0.02] text-center">
        <Trophy className="h-8 w-8 text-yellow-400" />
        <p className="text-sm font-medium text-zinc-300">Your vote has been cast!</p>
        <p className="text-xs text-zinc-500">Results update in real-time.</p>
      </div>
    );
  }

  const SideButton = ({ side, field, label }: { side: Side; field: keyof typeof votes; label: string }) => {
    const selected = votes[field] === side;
    return (
      <button
        onClick={() => setVotes((v) => ({ ...v, [field]: side }))}
        className={cn("flex-1 py-2 px-3 rounded-lg text-sm font-display font-bold tracking-wide border transition-all",
          selected
            ? (side === "PRO" ? "bg-pro/20 border-pro/40 text-pro shadow-[0_0_12px_rgba(0,212,255,0.2)]" : "bg-con/20 border-con/40 text-con shadow-[0_0_12px_rgba(255,59,59,0.2)]")
            : "border-white/5 bg-white/[0.02] text-zinc-500 hover:text-zinc-300 hover:border-white/10"
        )}
      >
        {label}
      </button>
    );
  };

  const categories = [
    { field: "persuasiveSide" as const, label: "More Persuasive", icon: "🎯" },
    { field: "evidenceSide" as const, label: "Stronger Evidence", icon: "📊" },
    { field: "respectfulSide" as const, label: "More Respectful", icon: "🤝" },
  ];

  return (
    <div className="space-y-4 p-5 rounded-xl border border-yellow-500/20 bg-yellow-500/5">
      <div className="flex items-center gap-2">
        <Trophy className="h-4 w-4 text-yellow-400" />
        <h3 className="font-display font-bold text-yellow-400 tracking-wide text-sm">CAST YOUR VOTE</h3>
      </div>
      <div className="space-y-3">
        {categories.map(({ field, label, icon }) => (
          <div key={field} className="space-y-1.5">
            <p className="text-xs text-zinc-500 font-medium">{icon} {label}</p>
            <div className="flex gap-2">
              <SideButton side="PRO" field={field} label="PRO" />
              <SideButton side="CON" field={field} label="CON" />
            </div>
          </div>
        ))}
      </div>
      <Button
        className="w-full bg-yellow-500 text-black font-bold hover:bg-yellow-400 disabled:opacity-40"
        onClick={handleSubmit}
        disabled={!allSelected || submitting}
      >
        {submitting ? "Submitting..." : "Submit Vote"}
      </Button>
    </div>
  );
}
