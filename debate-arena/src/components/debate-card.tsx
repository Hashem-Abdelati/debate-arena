"use client";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Eye, Users, Clock, Zap, Trophy, CircleDot } from "lucide-react";
import { TURN_STRUCTURE } from "@/lib/constants";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Room = {
  id: string;
  claim: string;
  category?: string | null;
  status: string;
  currentTurnIndex: number;
  participants: { side: string; user: { username: string } }[];
  _count?: { votes?: number };
};

export function DebateCard({ room, spectatorCount = 0 }: { room: Room; spectatorCount?: number }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [joining, setJoining] = useState<string | null>(null);

  const pro = room.participants.find((p) => p.side === "PRO");
  const con = room.participants.find((p) => p.side === "CON");
  const currentTurn = TURN_STRUCTURE[room.currentTurnIndex];
  const isParticipant = room.participants.some((p) => p.user.username === session?.user?.name);

  const handleJoin = async (side: "PRO" | "CON") => {
    if (!session) { router.push("/login"); return; }
    setJoining(side);
    try {
      const res = await fetch(`/api/debates/${room.id}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ side }),
      });
      if (res.ok) router.push(`/debate/${room.id}`);
    } finally { setJoining(null); }
  };

  const statusBadge = {
    WAITING: <Badge variant="waiting" className="gap-1"><CircleDot className="h-3 w-3" /> Waiting</Badge>,
    LIVE: <Badge variant="live" className="gap-1"><Zap className="h-3 w-3" /> LIVE</Badge>,
    FINISHED: <Badge variant="finished" className="gap-1"><Trophy className="h-3 w-3" /> Finished</Badge>,
  }[room.status];

  return (
    <div className="group relative rounded-xl border border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent hover:border-white/10 hover:from-white/[0.05] transition-all duration-300 p-5 flex flex-col gap-4">
      {/* Glow effect for live rooms */}
      {room.status === "LIVE" && (
        <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-green-500/5 to-transparent pointer-events-none" />
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-display text-base font-semibold text-white leading-snug line-clamp-2 group-hover:text-white/90">
            "{room.claim}"
          </p>
          {room.category && (
            <span className="mt-1.5 inline-block text-xs text-zinc-500 bg-white/5 px-2 py-0.5 rounded-full">{room.category}</span>
          )}
        </div>
        {statusBadge}
      </div>

      {/* Participants */}
      <div className="flex items-center gap-2">
        <div className={`flex-1 rounded-lg p-2.5 border text-center ${pro ? "border-pro/20 bg-pro/5" : "border-white/5 bg-white/[0.02]"}`}>
          <div className="text-xs text-pro/60 font-medium mb-0.5 font-display tracking-wider">PRO</div>
          <div className={`text-sm font-semibold truncate ${pro ? "text-pro" : "text-zinc-600"}`}>
            {pro?.user.username ?? "Open"}
          </div>
        </div>
        <div className="text-zinc-600 font-display text-sm font-bold">VS</div>
        <div className={`flex-1 rounded-lg p-2.5 border text-center ${con ? "border-con/20 bg-con/5" : "border-white/5 bg-white/[0.02]"}`}>
          <div className="text-xs text-con/60 font-medium mb-0.5 font-display tracking-wider">CON</div>
          <div className={`text-sm font-semibold truncate ${con ? "text-con" : "text-zinc-600"}`}>
            {con?.user.username ?? "Open"}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-zinc-500">
        <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {spectatorCount}</span>
        {room.status === "LIVE" && currentTurn && (
          <span className="flex items-center gap-1 text-green-400">
            <Clock className="h-3 w-3" />
            Round {Math.floor(room.currentTurnIndex / 2) + 1} — {currentTurn.label}
          </span>
        )}
        {room.status === "FINISHED" && (
          <span className="flex items-center gap-1 text-zinc-500"><Trophy className="h-3 w-3" /> {room._count?.votes ?? 0} votes</span>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-auto">
        <Link href={`/debate/${room.id}`} className="flex-1">
          <Button variant="outline" size="sm" className="w-full gap-1.5 border-white/10 text-zinc-300 hover:text-white hover:border-white/20">
            <Eye className="h-3.5 w-3.5" />
            {room.status === "FINISHED" ? "Results" : "Spectate"}
          </Button>
        </Link>
        {room.status === "WAITING" && !isParticipant && (
          <>
            {!pro && (
              <Button variant="pro" size="sm" className="flex-1 text-xs" onClick={() => handleJoin("PRO")} disabled={!!joining}>
                {joining === "PRO" ? "..." : "Join PRO"}
              </Button>
            )}
            {!con && (
              <Button variant="con" size="sm" className="flex-1 text-xs" onClick={() => handleJoin("CON")} disabled={!!joining}>
                {joining === "CON" ? "..." : "Join CON"}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
