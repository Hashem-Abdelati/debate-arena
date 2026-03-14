import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuth } from "@/lib/auth";
import { z } from "zod";

export async function GET() {
  try {
    const rooms = await prisma.debateRoom.findMany({
      include: {
        createdBy: { select: { id: true, username: true, affiliations: true } },
        participants: {
          include: { user: { select: { id: true, username: true, affiliations: true } } },
        },
        turns: { orderBy: { orderIndex: "asc" } },
        _count: { select: { votes: true } },
      },
      orderBy: [
        { status: "asc" }, // LIVE first via alphabetical trick
        { createdAt: "desc" },
      ],
    });

    // Sort: LIVE → WAITING → FINISHED
    const statusOrder: Record<string, number> = { LIVE: 0, WAITING: 1, FINISHED: 2 };
    rooms.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

    return NextResponse.json(rooms);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch debates" }, { status: 500 });
  }
}

const createSchema = z.object({
  claim: z.string().min(10).max(200),
  category: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await getAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { claim, category } = createSchema.parse(body);

    const room = await prisma.debateRoom.create({
      data: { claim, category, createdById: session.user.id },
      include: {
        createdBy: { select: { id: true, username: true, affiliations: true } },
        participants: { include: { user: { select: { id: true, username: true, affiliations: true } } } },
        turns: true,
        _count: { select: { votes: true } },
      },
    });

    return NextResponse.json(room, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0].message }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to create debate" }, { status: 500 });
  }
}
