import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getAuth } from "@/lib/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Trophy, Users, MessageSquare } from "lucide-react";

const TURN_LABELS = [
  "Pro Opening","Con Opening","Pro Rebuttal","Con Rebuttal","Pro Closing","Con Closing"
];

interface Props { params: { id: string } }

export default async function ResultsPage({ params }: Props) {
  const session = await getAuth();

  const room = await prisma.debateRoom.findUnique({
    where: { id: params.id },
    include: {
      createdBy: { select: { id: true, username: true, affiliations: true } },
      participants: {
        include: { user: { select: { id: true, username: true, affiliations: true } } },
      },
      turns: { orderBy: { orderIndex: "asc" } },
      arguments: {
        include: {
          user: { select: { id: true, username: true, affiliations: true } },
          turn: { select: { turnType: true, speakerSide: true, orderIndex: true } },
        },
        orderBy: { createdAt: "asc" },
      },
      votes: true,
    },
  });

  if (!room) notFound();
  if (room.status !== "FINISHED") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h1 className="font-display text-3xl font-bold mb-4">DEBATE IN PROGRESS</h1>
        <Link href={`/debate/${params.id}`}><Button>Watch Live</Button></Link>
      </div>
    );
  }

  const proParticipant = room.participants.find((p) => p.side === "PRO");
  const conParticipant = room.participants.find((p) => p.side === "CON");

  const votes = room.votes;
  const totalVotes = votes.length;

  const tally = {
    persuasive: { PRO: votes.filter((v) => v.persuasiveSide === "PRO").length, CON: votes.filter((v) => v.persuasiveSide === "CON").length },
    evidence: { PRO: votes.filter((v) => v.evidenceSide === "PRO").length, CON: votes.filter((v) => v.evidenceSide === "CON").length },
    respectful: { PRO: votes.filter((v) => v.respectfulSide === "PRO").length, CON: votes.filter((v) => v.respectfulSide === "CON").length },
  };

  // Determine winner by total vote weight
  const proTotal = tally.persuasive.PRO + tally.evidence.PRO + tally.respectful.PRO;
  const conTotal = tally.persuasive.CON + tally.evidence.CON + tally.respectful.CON;
  const winner = totalVotes === 0 ? null : proTotal > conTotal ? "PRO" : conTotal > proTotal ? "CON" : "TIE";

  const isParticipant = session && room.participants.some((p) => p.user.id === session.user.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href={`/debate/${params.id}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to room
      </Link>

      {/* Claim */}
      <div className="arena-card p-6 mb-6">
        <Badge variant="finished" className="mb-3">DEBATE FINISHED</Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-wide">{room.claim}</h1>
        {room.category && <p className="text-muted-foreground mt-2">{room.category}</p>}
      </div>

      {/* Winner banner */}
      {winner && (
        <div className={`arena-card p-6 mb-6 text-center border-2 ${
          winner === "PRO" ? "border-cyan-500/40 pro-glow" : winner === "CON" ? "border-orange-500/40 con-glow" : "border-border"
        }`}>
          <Trophy className={`w-10 h-10 mx-auto mb-3 ${winner === "PRO" ? "text-cyan-400" : winner === "CON" ? "text-orange-400" : "text-yellow-400"}`} />
          {winner === "TIE" ? (
            <div>
              <h2 className="font-display text-3xl font-black tracking-wide">IT&apos;S A TIE</h2>
              <p className="text-muted-foreground mt-2">Both sides were equally convincing</p>
            </div>
          ) : (
            <div>
              <h2 className="font-display text-3xl font-black tracking-wide mb-1">
                <span className={winner === "PRO" ? "text-cyan-400" : "text-orange-400"}>{winner}</span> WINS
              </h2>
              <p className="font-semibold text-lg">
                {winner === "PRO" ? proParticipant?.user.username : conParticipant?.user.username}
              </p>
              <p className="text-muted-foreground text-sm mt-1">
                {proTotal + conTotal} total votes cast
              </p>
            </div>
          )}
        </div>
      )}

      {/* Vote breakdown */}
      {totalVotes > 0 && (
        <div className="arena-card p-6 mb-6">
          <h3 className="font-display text-xl font-bold tracking-wide mb-5 flex items-center gap-2">
            <Users className="w-5 h-5" />
            VOTE BREAKDOWN
            <span className="text-sm font-normal text-muted-foreground font-sans ml-auto">{totalVotes} votes total</span>
          </h3>
          <div className="space-y-5">
            {[
              { key: "persuasive" as const, label: "More Persuasive", icon: "🎯" },
              { key: "evidence" as const, label: "Stronger Evidence", icon: "📊" },
              { key: "respectful" as const, label: "More Respectful", icon: "🤝" },
            ].map(({ key, label, icon }) => {
              const proV = tally[key].PRO;
              const conV = tally[key].CON;
              const total = proV + conV || 1;
              const proPct = Math.round((proV / total) * 100);
              const conPct = 100 - proPct;
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">{icon} {label}</span>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-cyan-400 font-semibold">{proParticipant?.user.username || "PRO"}: {proV}</span>
                      <span className="text-orange-400 font-semibold">{conParticipant?.user.username || "CON"}: {conV}</span>
                    </div>
                  </div>
                  <div className="h-3 rounded-full overflow-hidden flex bg-muted">
                    <div className="bg-cyan-500 h-full rounded-l-full transition-all" style={{ width: `${proPct}%` }} />
                    <div className="bg-orange-500 h-full rounded-r-full transition-all" style={{ width: `${conPct}%` }} />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>{proPct}%</span>
                    <span>{conPct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {totalVotes === 0 && (
        <div className="arena-card p-6 mb-6 text-center text-muted-foreground">
          No votes cast yet.
          {!isParticipant && session && <p className="mt-1 text-sm">Be the first to vote!</p>}
        </div>
      )}

      {/* Transcript */}
      <div className="arena-card">
        <div className="p-4 border-b border-border/50 flex items-center gap-2">
          <MessageSquare className="w-4 h-4" />
          <h3 className="font-display text-xl font-bold tracking-wide">FULL TRANSCRIPT</h3>
        </div>
        <div className="p-4 space-y-6">
          {room.arguments.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-6">No arguments were submitted</p>
          ) : (
            room.arguments.map((arg, i) => {
              const isPro = arg.turn.speakerSide === "PRO";
              const user = arg.user;
              return (
                <div key={arg.id} className="flex gap-4">
                  <div className={`w-1 rounded-full flex-shrink-0 ${isPro ? "bg-cyan-500/50" : "bg-orange-500/50"}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={`text-xs font-bold uppercase tracking-wider ${isPro ? "text-cyan-400" : "text-orange-400"}`}>
                        {TURN_LABELS[arg.turn.orderIndex]}
                      </span>
                      <Link href={`/profile/${user.username}`} className="text-sm font-semibold hover:underline">
                        {user.username}
                      </Link>
                    </div>
                    <p className="text-sm leading-relaxed">{arg.content}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
