"use client";
import { ArgumentEntry } from "@/types";
import { formatDistanceToNow } from "date-fns";

interface Props {
  arg: ArgumentEntry;
}

const TURN_LABELS: Record<string, string> = {
  "OPENING": "Opening Statement",
  "REBUTTAL": "Rebuttal",
  "CLOSING": "Closing Statement",
};

export default function ArgumentBubble({ arg }: Props) {
  const isPro = arg.turn.speakerSide === "PRO";
  
  return (
    <div className={`argument-appear flex ${isPro ? "justify-start" : "justify-end"}`}>
      <div className={`max-w-[85%] ${isPro ? "items-start" : "items-end"} flex flex-col gap-1`}>
        {/* Header */}
        <div className={`flex items-center gap-2 text-xs ${isPro ? "" : "flex-row-reverse"}`}>
          <span className={`font-semibold ${isPro ? "text-cyan-400" : "text-orange-400"}`}>
            {arg.user.username}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
            isPro
              ? "text-cyan-400 border-cyan-500/30 bg-cyan-500/10"
              : "text-orange-400 border-orange-500/30 bg-orange-500/10"
          }`}>
            {arg.turn.speakerSide} · {TURN_LABELS[arg.turn.turnType]}
          </span>
        </div>
        
        {/* Bubble */}
        <div className={`rounded-xl px-4 py-3 border text-sm leading-relaxed ${
          isPro
            ? "bg-cyan-500/8 border-cyan-500/25 rounded-tl-sm"
            : "bg-orange-500/8 border-orange-500/25 rounded-tr-sm"
        }`}>
          {arg.content}
        </div>
        
        <span className="text-[10px] text-muted-foreground px-1">
          {formatDistanceToNow(new Date(arg.createdAt), { addSuffix: true })}
        </span>
      </div>
    </div>
  );
}
