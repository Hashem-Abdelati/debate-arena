"use client";
import { useEffect, useState } from "react";
import { formatTimeLeft } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function DebateTimer({ 
  timeLeft, 
  totalTime, 
  isActive 
}: { 
  timeLeft: number; 
  totalTime: number; 
  isActive: boolean;
}) {
  const pct = Math.max(0, (timeLeft / totalTime) * 100);
  const isUrgent = timeLeft <= 15;
  const isWarning = timeLeft <= 30;

  return (
    <div className={cn("flex flex-col gap-2 p-4 rounded-xl border transition-all", 
      isActive ? (isUrgent ? "border-red-500/30 bg-red-500/5" : "border-pro/20 bg-pro/5") : "border-white/5 bg-white/[0.02]"
    )}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-500 font-display tracking-wider uppercase">Time Remaining</span>
        <span className={cn("font-display text-2xl font-bold tabular-nums",
          isUrgent ? "text-red-400 animate-pulse" : isWarning ? "text-yellow-400" : isActive ? "text-pro" : "text-zinc-500"
        )}>
          {formatTimeLeft(timeLeft)}
        </span>
      </div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-1000",
            isUrgent ? "bg-red-500" : isWarning ? "bg-yellow-500" : "bg-pro"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
