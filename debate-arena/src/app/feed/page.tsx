import { prisma } from "@/lib/prisma";
import DebateCard from "@/components/debate/DebateCard";
import { getAuth } from "@/lib/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, Swords, Zap } from "lucide-react";
import type { DebateRoom } from "@/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function FeedPage() {
  const session = await getAuth();

  const rooms = await prisma.debateRoom.findMany({
    include: {
      createdBy: { select: { id: true, username: true, affiliations: true } },
      participants: {
        include: { user: { select: { id: true, username: true, affiliations: true } } },
      },
      turns: { orderBy: { orderIndex: "asc" } },
      _count: { select: { votes: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const statusOrder: Record<string, number> = { LIVE: 0, WAITING: 1, FINISHED: 2 };
  const sorted = [...rooms].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

  const liveCount = rooms.filter((r) => r.status === "LIVE").length;
  const waitingCount = rooms.filter((r) => r.status === "WAITING").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero header */}
      <div className="mb-10">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-5xl sm:text-6xl font-black tracking-wide mb-2">
              THE <span className="text-cyan-400">ARENA</span>
            </h1>
            <p className="text-muted-foreground text-lg">Pick a side. Make your case. Let the crowd decide.</p>
          </div>
          {session && (
            <Link href="/create">
              <Button size="lg" className="gap-2 font-display font-bold tracking-wide">
                <Plus className="w-5 h-5" />
                START A DEBATE
              </Button>
            </Link>
          )}
        </div>

        {/* Stats bar */}
        <div className="flex gap-6 mt-6 pt-6 border-t border-border/50">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-sm font-medium"><span className="text-red-400 font-bold">{liveCount}</span> Live</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-500" />
            <span className="text-sm font-medium"><span className="text-yellow-400 font-bold">{waitingCount}</span> Waiting</span>
          </div>
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium"><span className="font-bold">{rooms.length}</span> Total debates</span>
          </div>
        </div>
      </div>

      {/* Rooms grid */}
      {sorted.length === 0 ? (
        <div className="text-center py-24">
          <Swords className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
          <h2 className="font-display text-2xl font-bold mb-2">NO DEBATES YET</h2>
          <p className="text-muted-foreground mb-6">Be the first to start a debate</p>
          {session ? (
            <Link href="/create">
              <Button size="lg">Start the first debate</Button>
            </Link>
          ) : (
            <Link href="/signup">
              <Button size="lg">Join to debate</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sorted.map((room) => (
            <DebateCard key={room.id} room={room as unknown as DebateRoom} />
          ))}
        </div>
      )}
    </div>
  );
}
