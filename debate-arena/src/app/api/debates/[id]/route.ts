import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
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
        _count: { select: { votes: true } },
      },
    });

    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
    return NextResponse.json(room);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch debate" }, { status: 500 });
  }
}
