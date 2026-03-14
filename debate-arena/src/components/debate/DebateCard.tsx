"use client";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Users, Clock, Zap, CheckCircle } from "lucide-react";
import { DebateRoom } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { useSession } from "next-auth/react";

interface Props {
  room: DebateRoom;
}

function StatusBadge({ status }: { status: string }) {
  if (status === "LIVE") return (
    <Badge variant="live" className="gap-1">
      <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
      LIVE
    </Badge>
  );
  if (status === "WAITING") return <Badge variant="waiting">WAITING</Badge>;
  return <Badge variant="finished">FINISHED</Badge>;
}

const TURN_LABELS = ["Pro Opening","Con Opening","Pro Rebuttal","Con Rebuttal","Pro Closing","Con Closing"];

export default function DebateCard({ room }: Props) {
  const { data: session } = useSession();
  const proSide = room.participants.find((p) => p.side === "PRO");
  const conSide = room.participants.find((p) => p.side === "CON");

  const isParticipant = session && room.participants.some((p) => p.user.id === session.user.id);
  const canJoinPro = !proSide && room.status === "WAITING" && session && !isParticipant;
  const canJoinCon = !conSide && room.status === "WAITING" && session && !isParticipant;

  const currentTurn = room.turns[room.currentTurnIndex];
  const turnLabel = currentTurn ? TURN_LABELS[room.currentTurnIndex] : null;

  return (
    <div className="arena-card group hover:border-border transition-all duration-200 hover:shadow-lg">
      {/* Top bar with status */}
      <div className="flex items-center justify-between p-4 pb-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <StatusBadge status={room.status} />
          {room.category && (
            <span className="text-xs text-muted-foreground">{room.category}</span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {room.status === "LIVE" && turnLabel && (
            <span className="flex items-center gap-1 text-cyan-400/80">
              <Zap className="w-3 h-3" />
              {turnLabel}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {room.spectatorCount ?? 0}
          </span>
          <span>{formatDistanceToNow(new Date(room.createdAt), { addSuffix: true })}</span>
        </div>
      </div>

      {/* Claim */}
      <div className="px-4 py-3">
        <p className="font-display text-xl font-bold leading-tight tracking-wide text-foreground group-hover:text-primary transition-colors line-clamp-2">
          {room.claim}
        </p>
      </div>

      {/* Sides */}
      <div className="px-4 pb-3 flex gap-2">
        <div className={`flex-1 rounded px-3 py-2 text-xs ${proSide ? "side-pro border" : "border border-dashed border-border"}`}>
          <div className="text-[10px] font-semibold uppercase tracking-wider mb-0.5 opacity-60">Pro</div>
          <div className="font-medium truncate">
            {proSide ? proSide.user.username : <span className="opacity-40">Open</span>}
          </div>
        </div>
        <div className="flex items-center text-muted-foreground font-display font-black text-sm">VS</div>
        <div className={`flex-1 rounded px-3 py-2 text-xs ${conSide ? "side-con border" : "border border-dashed border-border"}`}>
          <div className="text-[10px] font-semibold uppercase tracking-wider mb-0.5 opacity-60">Con</div>
          <div className="font-medium truncate">
            {conSide ? conSide.user.username : <span className="opacity-40">Open</span>}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 flex gap-2">
        <Link href={`/debate/${room.id}`} className="flex-1">
          <Button variant="outline" size="sm" className="w-full gap-2">
            <Eye className="w-3.5 h-3.5" />
            {room.status === "FINISHED" ? "Results" : "Spectate"}
          </Button>
        </Link>
        {canJoinPro && (
          <Link href={`/debate/${room.id}?join=PRO`}>
            <Button variant="pro" size="sm" className="gap-1">Join PRO</Button>
          </Link>
        )}
        {canJoinCon && (
          <Link href={`/debate/${room.id}?join=CON`}>
            <Button variant="con" size="sm" className="gap-1">Join CON</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
