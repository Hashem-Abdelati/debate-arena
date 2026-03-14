"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { getSocket } from "@/lib/socket-client";
import { TURN_ORDER } from "@/lib/debate-config";
import type { DebateRoom, ArgumentEntry, DebateTurn, Side } from "@/types";
import { Timer } from "@/components/debate/Timer";
import ArgumentBubble from "@/components/debate/ArgumentBubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import VotingPanel from "@/components/debate/VotingPanel";
import Link from "next/link";
import { Eye, Users, ArrowLeft, Loader2, Swords, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
const TURN_LABELS = TURN_ORDER.map((t) => t.label);

export default function DebateRoomPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const roomId = params.id as string;

  const [room, setRoom] = useState<DebateRoom | null>(null);
  const [arguments_, setArguments] = useState<ArgumentEntry[]>([]);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0);
  const [spectatorCount, setSpectatorCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitText, setSubmitText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [joiningAs, setJoiningAs] = useState<Side | null>(null);
  const [debateFinished, setDebateFinished] = useState(false);

  const transcriptRef = useRef<HTMLDivElement>(null);
  const hasJoined = useRef(false);

  // Fetch room data
  const fetchRoom = useCallback(async () => {
    const res = await fetch(`/api/debates/${roomId}`);
    if (!res.ok) { setError("Room not found"); setLoading(false); return; }
    const data = await res.json();
    setRoom(data);
    setArguments(data.arguments || []);
    setCurrentTurnIndex(data.currentTurnIndex || 0);
    const config = TURN_ORDER[data.currentTurnIndex];
    if (config && data.status === "LIVE") setSecondsLeft(config.timeLimitSeconds);
    setDebateFinished(data.status === "FINISHED");
    setLoading(false);
  }, [roomId]);

  // Socket setup
  useEffect(() => {
    fetchRoom();
    const socket = getSocket();

    socket.emit("join-room", roomId);

    socket.on("participant-joined", (participant) => {
      setRoom((prev) => {
        if (!prev) return prev;
        const exists = prev.participants.some((p) => p.id === participant.id);
        if (exists) return prev;
        return { ...prev, participants: [...prev.participants, participant] };
      });
    });

    socket.on("debate-started", ({ turns, room: roomUpdate }) => {
      setRoom((prev) => prev ? { ...prev, ...roomUpdate, turns } : prev);
      setCurrentTurnIndex(0);
      const config = TURN_ORDER[0];
      if (config) setSecondsLeft(config.timeLimitSeconds);
    });

    socket.on("new-argument", (arg) => {
      setArguments((prev) => {
        const exists = prev.some((a) => a.id === arg.id);
        return exists ? prev : [...prev, arg];
      });
    });

    socket.on("turn-changed", ({ turnIndex, turn }) => {
      setCurrentTurnIndex(turnIndex);
      const config = TURN_ORDER[turnIndex];
      if (config) setSecondsLeft(config.timeLimitSeconds);
      setRoom((prev) => prev ? { ...prev, currentTurnIndex: turnIndex } : prev);
    });

    socket.on("timer-update", ({ secondsLeft: sLeft, turnIndex }) => {
      if (turnIndex === currentTurnIndex || true) setSecondsLeft(sLeft);
    });

    socket.on("debate-finished", () => {
      setDebateFinished(true);
      setRoom((prev) => prev ? { ...prev, status: "FINISHED" } : prev);
    });

    socket.on("spectator-count", (count) => setSpectatorCount(count));

    socket.on("error", (msg) => setError(msg));

    return () => {
      socket.emit("leave-room", roomId);
      socket.off("participant-joined");
      socket.off("debate-started");
      socket.off("new-argument");
      socket.off("turn-changed");
      socket.off("timer-update");
      socket.off("debate-finished");
      socket.off("spectator-count");
      socket.off("error");
    };
  }, [roomId, fetchRoom]);

  // Auto-join if URL has ?join=PRO or ?join=CON
  useEffect(() => {
    const joinSide = searchParams.get("join") as Side | null;
    if (joinSide && session && room && room.status === "WAITING" && !hasJoined.current) {
      const alreadyIn = room.participants.some((p) => p.user.id === session.user.id);
      const sideTaken = room.participants.some((p) => p.side === joinSide);
      if (!alreadyIn && !sideTaken) {
        hasJoined.current = true;
        handleJoin(joinSide);
      }
    }
  }, [session, room, searchParams]);

  // Scroll transcript to bottom
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [arguments_]);

  function handleJoin(side: Side) {
    if (!session || !room) return;
    setJoiningAs(side);
    const socket = getSocket();
    socket.emit("participant-join", { roomId, userId: session.user.id, side });
    setTimeout(() => setJoiningAs(null), 2000);
  }

  function handleSubmitArgument() {
    if (!submitText.trim() || !session) return;
    setSubmitting(true);
    const socket = getSocket();
    socket.emit("submit-argument", {
      roomId,
      content: submitText.trim(),
      userId: session.user.id,
    });
    setSubmitText("");
    setTimeout(() => setSubmitting(false), 1000);
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error && !room) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <h2 className="font-display text-2xl font-bold">Room not found</h2>
        <Link href="/feed"><Button variant="outline">Back to Arena</Button></Link>
      </div>
    );
  }

  if (!room) return null;

  const proParticipant = room.participants.find((p) => p.side === "PRO");
  const conParticipant = room.participants.find((p) => p.side === "CON");
  const myParticipation = session ? room.participants.find((p) => p.user.id === session.user.id) : null;
  const isParticipant = !!myParticipation;

  const currentConfig = TURN_ORDER[currentTurnIndex];
  const isMyTurn = isParticipant && room.status === "LIVE" && currentConfig?.speakerSide === myParticipation?.side;
  const charLimit = currentConfig?.characterLimit || 300;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Back link */}
      <Link href="/feed" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Arena
      </Link>

      {/* Claim header */}
      <div className="arena-card p-6 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              {room.status === "WAITING" && <Badge variant="waiting">WAITING FOR OPPONENTS</Badge>}
              {room.status === "LIVE" && (
                <>
                  <Badge variant="live" className="gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                    LIVE
                  </Badge>
                  <span className="text-sm text-muted-foreground font-mono">
                    Round {currentTurnIndex + 1}/6 · {TURN_LABELS[currentTurnIndex]}
                  </span>
                </>
              )}
              {room.status === "FINISHED" && (
                <>
                  <Badge variant="finished">FINISHED</Badge>
                  <Link href={`/debate/${roomId}/results`}>
                    <Button variant="outline" size="sm" className="gap-2">
                      <ExternalLink className="w-3 h-3" />
                      See Results
                    </Button>
                  </Link>
                </>
              )}
              {room.category && <span className="text-xs text-muted-foreground">{room.category}</span>}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-wide leading-tight">
              {room.claim}
            </h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground shrink-0">
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {spectatorCount}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: participants + timer */}
        <div className="space-y-4">
          {/* PRO participant */}
          <div className={`arena-card p-4 border transition-all ${room.status === "LIVE" && currentConfig?.speakerSide === "PRO" ? "pro-glow" : ""}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">PRO SIDE</span>
              {room.status === "LIVE" && currentConfig?.speakerSide === "PRO" && (
                <span className="text-xs text-cyan-400 font-semibold animate-pulse">● SPEAKING</span>
              )}
            </div>
            {proParticipant ? (
              <div>
                <Link href={`/profile/${proParticipant.user.username}`} className="font-semibold hover:text-cyan-400 transition-colors">
                  {proParticipant.user.username}
                </Link>
                <div className="flex flex-wrap gap-1 mt-2">
                  {proParticipant.user.affiliations.slice(0, 2).map((a) => (
                    <span key={a} className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">{a}</span>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <p className="text-muted-foreground text-sm mb-3">Empty slot</p>
                {room.status === "WAITING" && session && !isParticipant && (
                  <Button variant="pro" size="sm" onClick={() => handleJoin("PRO")} disabled={!!joiningAs} className="w-full">
                    {joiningAs === "PRO" ? <Loader2 className="w-3 h-3 animate-spin" /> : "Join PRO"}
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Timer (visible when live) */}
          {room.status === "LIVE" && currentConfig && (
            <div className="arena-card p-4 flex flex-col items-center gap-3">
              <Timer
                secondsLeft={secondsLeft}
                totalSeconds={currentConfig.timeLimitSeconds}
                side={currentConfig.speakerSide}
                isActive={true}
              />
              <div className="text-center">
                <p className="font-display text-lg font-bold tracking-wide">{TURN_LABELS[currentTurnIndex]}</p>
                <p className="text-xs text-muted-foreground mt-1">{charLimit} char limit</p>
              </div>
            </div>
          )}

          {/* Round progress */}
          {(room.status === "LIVE" || room.status === "FINISHED") && (
            <div className="arena-card p-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-3">Round Progress</p>
              <div className="space-y-1.5">
                {TURN_ORDER.map((t, i) => (
                  <div key={i} className={`flex items-center gap-2 text-xs rounded px-2 py-1 transition-all ${
                    i === currentTurnIndex && room.status === "LIVE"
                      ? t.speakerSide === "PRO" ? "bg-cyan-500/15 text-cyan-400" : "bg-orange-500/15 text-orange-400"
                      : i < currentTurnIndex || room.status === "FINISHED"
                      ? "text-muted-foreground line-through opacity-50"
                      : "text-muted-foreground opacity-60"
                  }`}>
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border shrink-0 ${
                      i < currentTurnIndex || room.status === "FINISHED"
                        ? "border-muted-foreground/20 text-muted-foreground"
                        : i === currentTurnIndex && room.status === "LIVE"
                        ? t.speakerSide === "PRO" ? "border-cyan-500/50 text-cyan-400" : "border-orange-500/50 text-orange-400"
                        : "border-border"
                    }`}>{i + 1}</span>
                    {t.label}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CON participant */}
          <div className={`arena-card p-4 border transition-all ${room.status === "LIVE" && currentConfig?.speakerSide === "CON" ? "con-glow" : ""}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-orange-400">CON SIDE</span>
              {room.status === "LIVE" && currentConfig?.speakerSide === "CON" && (
                <span className="text-xs text-orange-400 font-semibold animate-pulse">● SPEAKING</span>
              )}
            </div>
            {conParticipant ? (
              <div>
                <Link href={`/profile/${conParticipant.user.username}`} className="font-semibold hover:text-orange-400 transition-colors">
                  {conParticipant.user.username}
                </Link>
                <div className="flex flex-wrap gap-1 mt-2">
                  {conParticipant.user.affiliations.slice(0, 2).map((a) => (
                    <span key={a} className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20">{a}</span>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <p className="text-muted-foreground text-sm mb-3">Empty slot</p>
                {room.status === "WAITING" && session && !isParticipant && (
                  <Button variant="con" size="sm" onClick={() => handleJoin("CON")} disabled={!!joiningAs} className="w-full">
                    {joiningAs === "CON" ? <Loader2 className="w-3 h-3 animate-spin" /> : "Join CON"}
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Voting panel */}
          {debateFinished && (
            <VotingPanel roomId={roomId} isParticipant={isParticipant} />
          )}
        </div>

        {/* Center + Right: transcript */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Status banner */}
          {room.status === "WAITING" && (
            <div className="arena-card p-6 text-center border-dashed">
              <Swords className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
              <h3 className="font-display text-xl font-bold mb-1">WAITING FOR CHALLENGERS</h3>
              <p className="text-muted-foreground text-sm">
                {room.participants.length === 0
                  ? "Both Pro and Con slots are open"
                  : "One side is filled. Waiting for the other challenger."}
              </p>
              {!session && (
                <p className="text-sm mt-3">
                  <Link href="/login" className="text-primary hover:underline">Log in</Link> to join a side
                </p>
              )}
            </div>
          )}

          {/* Transcript */}
          {(arguments_.length > 0 || room.status === "LIVE") && (
            <div className="arena-card flex-1 flex flex-col" style={{ minHeight: "400px" }}>
              <div className="p-4 border-b border-border/50 flex items-center justify-between">
                <h3 className="font-semibold text-sm">Transcript</h3>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1 text-cyan-400/60">■ PRO</span>
                  <span className="flex items-center gap-1 text-orange-400/60">■ CON</span>
                </div>
              </div>
              <div
                ref={transcriptRef}
                className="flex-1 overflow-y-auto p-4 space-y-4"
                style={{ maxHeight: "500px" }}
              >
                {arguments_.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground text-sm">
                    {room.status === "LIVE" ? "Waiting for the first argument..." : "No arguments yet"}
                  </div>
                ) : (
                  arguments_.map((arg) => (
                    <ArgumentBubble key={arg.id} arg={arg} />
                  ))
                )}
              </div>
            </div>
          )}

          {/* Input area */}
          {isMyTurn && room.status === "LIVE" && (
            <div className={`arena-card p-4 border-2 ${myParticipation?.side === "PRO" ? "border-cyan-500/40 pro-glow" : "border-orange-500/40 con-glow"}`}>
              <div className={`flex items-center gap-2 mb-3 text-sm font-semibold ${myParticipation?.side === "PRO" ? "text-cyan-400" : "text-orange-400"}`}>
                <span className="animate-pulse">●</span>
                YOUR TURN — {TURN_LABELS[currentTurnIndex]}
              </div>
              <Textarea
                value={submitText}
                onChange={(e) => setSubmitText(e.target.value.slice(0, charLimit))}
                placeholder={`State your ${currentConfig?.turnType.toLowerCase() || "argument"}... (max ${charLimit} chars)`}
                className={`mb-3 text-sm resize-none border-0 bg-transparent focus-visible:ring-1 ${
                  myParticipation?.side === "PRO" ? "focus-visible:ring-cyan-500/50" : "focus-visible:ring-orange-500/50"
                }`}
                rows={4}
                disabled={submitting}
              />
              <div className="flex items-center justify-between">
                <span className={`text-xs tabular-nums ${submitText.length > charLimit * 0.9 ? "text-destructive" : "text-muted-foreground"}`}>
                  {submitText.length}/{charLimit}
                </span>
                <Button
                  onClick={handleSubmitArgument}
                  disabled={!submitText.trim() || submitting}
                  variant={myParticipation?.side === "PRO" ? "pro" : "con"}
                  size="sm"
                  className="font-display font-bold tracking-wide"
                >
                  {submitting ? <Loader2 className="w-3 h-3 animate-spin" /> : "SUBMIT"}
                </Button>
              </div>
            </div>
          )}

          {/* Spectator / waiting message */}
          {room.status === "LIVE" && !isMyTurn && !debateFinished && (
            <div className="arena-card p-4 text-center">
              {isParticipant ? (
                <p className="text-muted-foreground text-sm">
                  Waiting for your turn: <span className={currentConfig?.speakerSide === "PRO" ? "text-cyan-400" : "text-orange-400"}>
                    {currentConfig?.speakerSide} is speaking
                  </span>
                </p>
              ) : (
                <p className="text-muted-foreground text-sm">
                  <Eye className="w-3 h-3 inline mr-1" />
                  Watching as spectator
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
