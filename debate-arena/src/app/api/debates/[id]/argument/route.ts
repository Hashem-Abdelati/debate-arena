import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { startTurnTimer, clearRoomTimer, getIO } from "@/lib/socket-helpers";
import { z } from "zod";

const schema = z.object({ content: z.string().min(1).max(300) });

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid content" }, { status: 400 });

  const room = await prisma.debateRoom.findUnique({
    where: { id },
    include: { participants: true, turns: { orderBy: { orderIndex: "asc" } } },
  });

  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  if (room.status !== "LIVE") return NextResponse.json({ error: "Debate not live" }, { status: 400 });

  const participant = room.participants.find((p) => p.userId === session.user.id);
  if (!participant) return NextResponse.json({ error: "Not a participant" }, { status: 403 });

  const currentTurn = room.turns[room.currentTurnIndex];
  if (!currentTurn) return NextResponse.json({ error: "No current turn" }, { status: 400 });
  if (currentTurn.speakerSide !== participant.side) return NextResponse.json({ error: "Not your turn" }, { status: 403 });

  if (parsed.data.content.length > currentTurn.characterLimit) {
    return NextResponse.json({ error: `Exceeds ${currentTurn.characterLimit} character limit` }, { status: 400 });
  }

  const argument = await prisma.argumentEntry.create({
    data: { roomId: id, turnId: currentTurn.id, userId: session.user.id!, content: parsed.data.content },
    include: { user: { select: { id: true, username: true } }, turn: true },
  });

  const nextTurnIndex = room.currentTurnIndex + 1;
  const isLastTurn = nextTurnIndex >= room.turns.length;
  const io = getIO();

  let updatedRoom;
  if (isLastTurn) {
    updatedRoom = await prisma.debateRoom.update({
      where: { id },
      data: { status: "FINISHED", finishedAt: new Date(), currentTurnIndex: nextTurnIndex },
    });
  } else {
    updatedRoom = await prisma.debateRoom.update({
      where: { id },
      data: { currentTurnIndex: nextTurnIndex },
    });
  }

  if (io) {
    io.to(`room:${id}`).emit("argument-posted", { argument });
    clearRoomTimer(id);

    if (isLastTurn) {
      io.to(`room:${id}`).emit("debate-finished", { room: updatedRoom });
    } else {
      const nextTurn = room.turns[nextTurnIndex];
      io.to(`room:${id}`).emit("turn-changed", { turnIndex: nextTurnIndex, turn: nextTurn });
      startTurnTimer(id, nextTurnIndex, nextTurn.timeLimitSeconds);
    }
  }

  return NextResponse.json({ argument, nextTurnIndex, isFinished: isLastTurn });
}
