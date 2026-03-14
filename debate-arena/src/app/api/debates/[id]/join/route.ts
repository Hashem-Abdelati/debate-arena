import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { startTurnTimer, getIO } from "@/lib/socket-helpers";
import { z } from "zod";

const schema = z.object({ side: z.enum(["PRO", "CON"]) });

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid side" }, { status: 400 });

  const room = await prisma.debateRoom.findUnique({
    where: { id },
    include: { participants: true, turns: { orderBy: { orderIndex: "asc" } } },
  });
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  if (room.status !== "WAITING") return NextResponse.json({ error: "Room not in waiting state" }, { status: 400 });

  const alreadyJoined = room.participants.find((p) => p.userId === session.user.id);
  if (alreadyJoined) return NextResponse.json({ error: "Already joined" }, { status: 400 });

  const sideOccupied = room.participants.find((p) => p.side === parsed.data.side);
  if (sideOccupied) return NextResponse.json({ error: "Side already taken" }, { status: 400 });

  const participant = await prisma.debateParticipant.create({
    data: { roomId: id, userId: session.user.id!, side: parsed.data.side },
    include: { user: { select: { id: true, username: true, affiliations: true } } },
  });

  const allParticipants = [...room.participants, participant];
  let updatedRoom = null;
  const io = getIO();

  if (io) io.to(`room:${id}`).emit("participant-joined", { participant });

  if (allParticipants.length === 2) {
    updatedRoom = await prisma.debateRoom.update({
      where: { id },
      data: { status: "LIVE", startedAt: new Date(), currentTurnIndex: 0 },
    });

    if (io) {
      const firstTurn = room.turns[0];
      io.to(`room:${id}`).emit("debate-started", { room: updatedRoom });
      io.to(`room:${id}`).emit("turn-changed", { turnIndex: 0, turn: firstTurn });
      startTurnTimer(id, 0, firstTurn.timeLimitSeconds);
    }
  }

  return NextResponse.json({ participant, started: allParticipants.length === 2 });
}
