"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { io, Socket } from "socket.io-client";
import { Transcript } from "./transcript";
import { DebateTimer } from "./timer";
import { TurnIndicator } from "./turn-indicator";
import { ArgumentInput } from "./argument-input";
import { VotePanel } from "./vote-panel";
import { AffiliationTag } from "@/components/affiliation-tag";
import { Badge } from "@/components/ui/badge";
import { TURN_STRUCTURE } from "@/lib/constants";
import { Zap, Eye, Trophy, CircleDot } from "lucide-react";
import { cn } from "@/lib/utils";

type Room = {
  id: string;
  claim: string;
  category?: string | null;
  status: string;
  currentTurnIndex: number;
  participants: { side: string; user: { id: string; username: string; affiliations: string[] } }[];
  turns: { id: string; speakerSide: string; turnType: string; orderIndex: number; timeLimitSeconds: number; characterLimit: number }[];
  arguments: { id: string; content: string; createdAt: string; turn: { speakerSide: string; turnType: string; orderIndex: number }; user: { id: string; username: string } }[];
  votes: { persuasiveSide: string; evidenceSide: string; respectfulSide: string }[];
};

export function DebateRoomClient({ initialRoom, hasVoted: initialHasVoted }: { initialRoom: Room; hasVoted: boolean }) {
  const { data: session } = useSession();
  const [room, setRoom] = useState(initialRoom);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [spectators, setSpectators] = useState(0);
  const socketRef = useRef<Socket | null>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  const currentTurn = TURN_STRUCTURE[room.currentTurnIndex];
  const myParticipant = room.participants.find((p) => p.user.id === session?.user?.id || p.user.username === session?.user?.name);
  const isMyTurn = myParticipant && currentTurn && currentTurn.speakerSide === myParticipant.side && room.status === "LIVE";
  const canVote = room.status === "FINISHED" && !myParticipant;

  // Scroll transcript on new args
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [room.arguments]);

  // Initialize timer from current turn
  useEffect(() => {
    if (room.status === "LIVE" && currentTurn) {
      setTimeLeft(currentTurn.timeLimitSeconds);
    }
  }, [room.currentTurnIndex, room.status]);

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:3000", { transports: ["websocket"], path: "/api/socket/io" });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join-room", room.id);
    });

    socket.on("timer-update", ({ timeLeft: t }: { timeLeft: number }) => setTimeLeft(t));

    socket.on("argument-posted", ({ argument }: { argument: any }) => {
      setRoom((prev) => ({ ...prev, arguments: [...prev.arguments, argument] }));
    });

    socket.on("turn-changed", ({ turnIndex, turn }: { turnIndex: number; turn: any }) => {
      setRoom((prev) => ({ ...prev, currentTurnIndex: turnIndex }));
    });

    socket.on("debate-started", ({ room: updatedRoom }: { room: any }) => {
      setRoom((prev) => ({ ...prev, status: updatedRoom.status, startedAt: updatedRoom.startedAt, currentTurnIndex: 0 }));
    });

    socket.on("debate-finished", ({ room: updatedRoom }: { room: any }) => {
      setRoom((prev) => ({ ...prev, status: "FINISHED", finishedAt: updatedRoom.finishedAt }));
    });

    socket.on("participant-joined", ({ participant }: { participant: any }) => {
      setRoom((prev) => {
        const exists = prev.participants.some((p) => p.user.id === participant.user.id);
        if (exists) return prev;
        return { ...prev, participants: [...prev.participants, participant] };
      });
    });

    socket.on("vote-cast", () => {
      // Refresh room data for vote counts
    });

    return () => {
      socket.emit("leave-room", room.id);
      socket.disconnect();
    };
  }, [room.id]);

  const submitArgument = useCallback(async (content: string) => {
    const res = await fetch(`/api/debates/${room.id}/argument`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    if (!res.ok) {
      const err = await res.json();
      alert(err.error ?? "Failed to submit");
    }
  }, [room.id]);

  const pro = room.participants.find((p) => p.side === "PRO");
  const con = room.participants.find((p) => p.side === "CON");

  // Vote tallies
  const voteTally = room.votes.reduce((acc, v) => {
    acc.persuasive[v.persuasiveSide as "PRO"|"CON"]++;
    acc.evidence[v.evidenceSide as "PRO"|"CON"]++;
    acc.respectful[v.respectfulSide as "PRO"|"CON"]++;
    return acc;
  }, {
    persuasive: { PRO: 0, CON: 0 },
    evidence: { PRO: 0, CON: 0 },
    respectful: { PRO: 0, CON: 0 },
  });
  const totalVotes = room.votes.length;

  return (
    <div className="min-h-screen bg-[#0A0A0F] pt-16">
      {/* Header */}
      <div className="border-b border-white/5 bg-[#0A0A0F]/80 backdrop-blur-xl sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-2">
            {room.status === "LIVE" && <Badge variant="live" className="gap-1 text-xs"><Zap className="h-3 w-3" />LIVE</Badge>}
            {room.status === "WAITING" && <Badge variant="waiting" className="gap-1 text-xs"><CircleDot className="h-3 w-3" />WAITING</Badge>}
            {room.status === "FINISHED" && <Badge variant="finished" className="gap-1 text-xs"><Trophy className="h-3 w-3" />FINISHED</Badge>}
            {room.category && <span className="text-xs text-zinc-500 bg-white/5 px-2 py-0.5 rounded-full">{room.category}</span>}
          </div>
          <h1 className="font-display text-xl md:text-2xl font-bold text-white leading-tight">"{room.claim}"</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] gap-6">
        {/* Left Panel */}
        <div className="space-y-4">
          {/* PRO Debater */}
          <div className={cn("p-4 rounded-xl border transition-all", 
            pro ? "border-pro/20 bg-pro/5" : "border-white/5 bg-white/[0.02]",
            room.status === "LIVE" && currentTurn?.speakerSide === "PRO" && "shadow-[0_0_20px_rgba(0,212,255,0.1)]"
          )}>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-display text-xs font-bold text-pro/60 tracking-widest uppercase">PRO</span>
              {room.status === "LIVE" && currentTurn?.speakerSide === "PRO" && (
                <span className="h-2 w-2 rounded-full bg-pro animate-pulse" />
              )}
            </div>
            {pro ? (
              <>
                <p className="font-display font-bold text-pro text-lg">{pro.user.username}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {pro.user.affiliations.map((a) => <AffiliationTag key={a} label={a} />)}
                </div>
              </>
            ) : (
              <p className="text-zinc-600 text-sm">Awaiting challenger...</p>
            )}
          </div>

          {/* Round Progress */}
          {room.status !== "WAITING" && (
            <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02]">
              <p className="text-xs font-display font-bold tracking-wider text-zinc-500 uppercase mb-3">Round Progress</p>
              <TurnIndicator currentTurnIndex={room.currentTurnIndex} />
            </div>
          )}
        </div>

        {/* Center — Transcript */}
        <div className="flex flex-col gap-4">
          {room.status === "LIVE" && currentTurn && (
            <DebateTimer 
              timeLeft={timeLeft} 
              totalTime={currentTurn.timeLimitSeconds} 
              isActive={true}
            />
          )}

          <div 
            ref={transcriptRef}
            className="flex-1 rounded-xl border border-white/5 bg-white/[0.02] p-4 overflow-y-auto max-h-[60vh] min-h-[300px]"
          >
            <Transcript arguments={room.arguments} participants={room.participants} />
          </div>

          {/* Argument Input */}
          {isMyTurn && currentTurn && (
            <ArgumentInput
              side={myParticipant!.side as "PRO" | "CON"}
              charLimit={currentTurn.characterLimit}
              onSubmit={submitArgument}
              disabled={false}
            />
          )}

          {/* Waiting message */}
          {myParticipant && !isMyTurn && room.status === "LIVE" && (
            <div className={cn("p-4 rounded-xl border text-center text-sm",
              myParticipant.side === "PRO" ? "border-con/20 bg-con/5 text-con/70" : "border-pro/20 bg-pro/5 text-pro/70"
            )}>
              Waiting for {currentTurn?.speakerSide === "PRO" ? "PRO" : "CON"} to speak...
            </div>
          )}

          {/* Vote panel */}
          {canVote && (
            <VotePanel roomId={room.id} onVoted={() => {}} hasVoted={initialHasVoted} />
          )}
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          {/* CON Debater */}
          <div className={cn("p-4 rounded-xl border transition-all",
            con ? "border-con/20 bg-con/5" : "border-white/5 bg-white/[0.02]",
            room.status === "LIVE" && currentTurn?.speakerSide === "CON" && "shadow-[0_0_20px_rgba(255,59,59,0.1)]"
          )}>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-display text-xs font-bold text-con/60 tracking-widest uppercase">CON</span>
              {room.status === "LIVE" && currentTurn?.speakerSide === "CON" && (
                <span className="h-2 w-2 rounded-full bg-con animate-pulse" />
              )}
            </div>
            {con ? (
              <>
                <p className="font-display font-bold text-con text-lg">{con.user.username}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {con.user.affiliations.map((a) => <AffiliationTag key={a} label={a} />)}
                </div>
              </>
            ) : (
              <p className="text-zinc-600 text-sm">Awaiting challenger...</p>
            )}
          </div>

          {/* Stats */}
          {room.status === "LIVE" && (
            <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02] space-y-2">
              <p className="text-xs font-display font-bold tracking-wider text-zinc-500 uppercase">Round Info</p>
              {currentTurn && (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Round</span>
                    <span className="text-white font-medium">{Math.floor(room.currentTurnIndex / 2) + 1} of 3</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Type</span>
                    <span className="text-white font-medium">{currentTurn.turnType}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Speaker</span>
                    <span className={cn("font-bold", currentTurn.speakerSide === "PRO" ? "text-pro" : "text-con")}>
                      {currentTurn.speakerSide}
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Vote Results */}
          {room.status === "FINISHED" && totalVotes > 0 && (
            <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02] space-y-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-yellow-400" />
                <p className="text-xs font-display font-bold tracking-wider text-yellow-400 uppercase">Results ({totalVotes} votes)</p>
              </div>
              {(["persuasive", "evidence", "respectful"] as const).map((cat) => {
                const catLabel = { persuasive: "Persuasion", evidence: "Evidence", respectful: "Respect" }[cat];
                const { PRO, CON } = voteTally[cat];
                const total = PRO + CON || 1;
                return (
                  <div key={cat}>
                    <div className="flex justify-between text-xs text-zinc-500 mb-1">
                      <span>{catLabel}</span>
                      <span>{PRO}–{CON}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/5 overflow-hidden flex">
                      <div className="bg-pro transition-all" style={{ width: `${(PRO / total) * 100}%` }} />
                      <div className="bg-con transition-all flex-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
