"use client";
import { AffiliationTag } from "@/components/affiliation-tag";
import { TURN_STRUCTURE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils";

type Argument = {
  id: string;
  content: string;
  createdAt: string | Date;
  turn: { speakerSide: string; turnType: string; orderIndex: number };
  user: { id: string; username: string };
};

type Participant = {
  side: string;
  user: { id: string; username: string; affiliations: string[] };
};

export function Transcript({ arguments: args, participants }: { arguments: Argument[]; participants: Participant[] }) {
  if (!args.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-4xl mb-3">⚔️</div>
        <p className="text-zinc-500 text-sm">The debate hasn't started yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {args.map((arg, i) => {
        const isPro = arg.turn.speakerSide === "PRO";
        const turnInfo = TURN_STRUCTURE[arg.turn.orderIndex];
        const participant = participants.find((p) => p.user.id === arg.user.id);
        const prevTurnIndex = i > 0 ? args[i - 1].turn.orderIndex : -1;
        const showTurnHeader = arg.turn.orderIndex !== prevTurnIndex;

        return (
          <div key={arg.id}>
            {showTurnHeader && (
              <div className={cn("flex items-center gap-3 my-4", isPro ? "justify-start" : "justify-end")}>
                <div className={cn("h-px flex-1 max-w-[80px]", isPro ? "bg-gradient-to-r from-pro/30 to-transparent" : "bg-gradient-to-l from-con/30 to-transparent")} />
                <span className={cn("text-xs font-display font-bold tracking-widest uppercase px-3 py-1 rounded-full border",
                  isPro ? "text-pro border-pro/20 bg-pro/5" : "text-con border-con/20 bg-con/5"
                )}>
                  {turnInfo?.label}
                </span>
                <div className={cn("h-px flex-1 max-w-[80px]", isPro ? "bg-gradient-to-l from-pro/30 to-transparent" : "bg-gradient-to-r from-con/30 to-transparent")} />
              </div>
            )}

            <div className={cn("flex gap-3 animate-slide-in", isPro ? "justify-start" : "justify-end")}>
              {isPro && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-pro/20 border border-pro/30 flex items-center justify-center text-xs font-bold text-pro">
                  {arg.user.username[0].toUpperCase()}
                </div>
              )}
              <div className={cn("max-w-[75%] space-y-1", isPro ? "items-start" : "items-end flex flex-col")}>
                <div className={cn("flex items-center gap-2 text-xs", isPro ? "flex-row" : "flex-row-reverse")}>
                  <span className={cn("font-display font-bold tracking-wide", isPro ? "text-pro" : "text-con")}>
                    {arg.user.username}
                  </span>
                  {participant?.user.affiliations.slice(0, 1).map((a) => <AffiliationTag key={a} label={a} className="text-[10px] px-1.5 py-0" />)}
                </div>
                <div className={cn("rounded-2xl px-4 py-3 text-sm leading-relaxed border",
                  isPro ? "rounded-tl-sm bg-pro/5 border-pro/15 text-zinc-200" : "rounded-tr-sm bg-con/5 border-con/15 text-zinc-200"
                )}>
                  {arg.content}
                </div>
              </div>
              {!isPro && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-con/20 border border-con/30 flex items-center justify-center text-xs font-bold text-con">
                  {arg.user.username[0].toUpperCase()}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
