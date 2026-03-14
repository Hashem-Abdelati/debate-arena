"use client";
import { TURN_STRUCTURE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, CircleDot } from "lucide-react";

export function TurnIndicator({ currentTurnIndex }: { currentTurnIndex: number }) {
  return (
    <div className="space-y-1">
      {TURN_STRUCTURE.map((turn, i) => {
        const isCurrent = i === currentTurnIndex;
        const isPast = i < currentTurnIndex;
        const isFuture = i > currentTurnIndex;
        return (
          <div key={i} className={cn("flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs transition-all",
            isCurrent ? (turn.speakerSide === "PRO" ? "bg-pro/10 border border-pro/20" : "bg-con/10 border border-con/20") :
            isPast ? "opacity-40" : "opacity-30"
          )}>
            <div className="flex-shrink-0">
              {isPast ? <CheckCircle2 className="h-3.5 w-3.5 text-zinc-500" /> :
               isCurrent ? <CircleDot className={cn("h-3.5 w-3.5 animate-pulse", turn.speakerSide === "PRO" ? "text-pro" : "text-con")} /> :
               <Circle className="h-3.5 w-3.5 text-zinc-600" />}
            </div>
            <span className={cn("font-medium font-display tracking-wide",
              isCurrent ? (turn.speakerSide === "PRO" ? "text-pro" : "text-con") :
              isPast ? "text-zinc-600" : "text-zinc-600"
            )}>
              {turn.label}
            </span>
            <span className={cn("ml-auto text-[10px]", isCurrent ? "text-zinc-400" : "text-zinc-700")}>
              {turn.characterLimit}ch / {turn.timeLimitSeconds}s
            </span>
          </div>
        );
      })}
    </div>
  );
}
