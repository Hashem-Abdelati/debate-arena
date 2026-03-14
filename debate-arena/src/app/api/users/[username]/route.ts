import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: { username: string } }) {
  try {
    const user = await prisma.user.findUnique({
      where: { username: params.username },
      select: {
        id: true,
        username: true,
        affiliations: true,
        createdAt: true,
        createdRooms: {
          select: { id: true, claim: true, status: true, createdAt: true },
          orderBy: { createdAt: "desc" },
          take: 5,
        },
        participants: {
          include: {
            room: {
              select: { id: true, claim: true, status: true, createdAt: true },
            },
          },
          orderBy: { room: { createdAt: "desc" } },
          take: 10,
        },
      },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Calculate wins/losses from finished debates
    const finishedParticipations = user.participants.filter((p) => p.room.status === "FINISHED");
    let wins = 0;
    let losses = 0;

    for (const p of finishedParticipations) {
      const votes = await prisma.vote.findMany({ where: { roomId: p.room.id } });
      if (votes.length === 0) continue;

      const proVotes = votes.filter((v) => v.persuasiveSide === "PRO").length;
      const conVotes = votes.filter((v) => v.persuasiveSide === "CON").length;
      const winner = proVotes >= conVotes ? "PRO" : "CON";

      if (p.side === winner) wins++;
      else losses++;
    }

    return NextResponse.json({
      ...user,
      stats: {
        totalDebates: user.participants.length,
        wins,
        losses,
        debatesCreated: user.createdRooms.length,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}
