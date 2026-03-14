"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { Loader2, CheckCircle, Trophy } from "lucide-react";

type Side = "PRO" | "CON";

interface VoteState {
  persuasiveSide: Side | null;
  evidenceSide: Side | null;
  respectfulSide: Side | null;
}

interface Props {
  roomId: string;
  isParticipant: boolean;
  onVoted?: () => void;
  existingVote?: { persuasiveSide: Side; evidenceSide: Side; respectfulSide: Side } | null;
}

const categories = [
  { key: "persuasiveSide" as const, label: "More Persuasive", icon: "🎯" },
  { key: "evidenceSide" as const, label: "Stronger Evidence", icon: "📊" },
  { key: "respectfulSide" as const, label: "More Respectful", icon: "🤝" },
];

function SideButton({ side, selected, onClick }: { side: Side; selected: boolean; onClick: () => void }) {
  const isPro = side === "PRO";
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-3 px-4 rounded-lg border text-sm font-semibold transition-all ${
        selected
          ? isPro
            ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-400 shadow-[0_0_16px_rgba(6,182,212,0.2)]"
            : "bg-orange-500/20 border-orange-500/50 text-orange-400 shadow-[0_0_16px_rgba(249,115,22,0.2)]"
          : "bg-muted/50 border-border hover:border-border/80 text-muted-foreground hover:text-foreground"
      }`}
    >
      {side}
    </button>
  );
}

export default function VotingPanel({ roomId, isParticipant, onVoted, existingVote }: Props) {
  const { data: session } = useSession();
  const [votes, setVotes] = useState<VoteState>({
    persuasiveSide: existingVote?.persuasiveSide || null,
    evidenceSide: existingVote?.evidenceSide || null,
    respectfulSide: existingVote?.respectfulSide || null,
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(!!existingVote);

  if (!session) {
    return (
      <div className="arena-card p-6 text-center">
        <p className="text-muted-foreground text-sm">Sign in to vote on this debate</p>
      </div>
    );
  }

  if (isParticipant) {
    return (
      <div className="arena-card p-6 text-center border-border/50">
        <Trophy className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-40" />
        <p className="text-muted-foreground text-sm">Participants cannot vote</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="arena-card p-6">
        <div className="flex items-center gap-3 text-green-400 mb-4">
          <CheckCircle className="w-5 h-5" />
          <span className="font-semibold">Vote submitted!</span>
        </div>
        <div className="space-y-2 text-sm">
          {categories.map((cat) => (
            <div key={cat.key} className="flex items-center justify-between">
              <span className="text-muted-foreground">{cat.icon} {cat.label}</span>
              <span className={votes[cat.key] === "PRO" ? "text-cyan-400 font-semibold" : "text-orange-400 font-semibold"}>
                {votes[cat.key]}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const allSelected = votes.persuasiveSide && votes.evidenceSide && votes.respectfulSide;

  async function handleSubmit() {
    if (!allSelected) return;
    setLoading(true);
    const res = await fetch(`/api/debates/${roomId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(votes),
    });
    setLoading(false);
    if (res.ok) {
      setSubmitted(true);
      onVoted?.();
    }
  }

  return (
    <div className="arena-card p-6">
      <div className="flex items-center gap-2 mb-5">
        <Trophy className="w-5 h-5 text-yellow-400" />
        <h3 className="font-display text-xl font-bold tracking-wide">CAST YOUR VOTE</h3>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => (
          <div key={cat.key}>
            <p className="text-sm text-muted-foreground mb-2">{cat.icon} {cat.label}</p>
            <div className="flex gap-2">
              <SideButton
                side="PRO"
                selected={votes[cat.key] === "PRO"}
                onClick={() => setVotes((v) => ({ ...v, [cat.key]: "PRO" }))}
              />
              <SideButton
                side="CON"
                selected={votes[cat.key] === "CON"}
                onClick={() => setVotes((v) => ({ ...v, [cat.key]: "CON" }))}
              />
            </div>
          </div>
        ))}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!allSelected || loading}
        className="w-full mt-5 font-display font-bold tracking-wide"
        size="lg"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        SUBMIT VOTES
      </Button>
    </div>
  );
}
