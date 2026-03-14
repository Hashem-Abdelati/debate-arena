import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { z } from "zod";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true, username: true, email: false, affiliations: true, createdAt: true,
      createdRooms: { select: { id: true, claim: true, status: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 5 },
      participations: {
        include: { room: { select: { id: true, claim: true, status: true, finishedAt: true, votes: true } } },
        orderBy: { id: "desc" },
        take: 10,
      },
    },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Calculate stats
  const debates = user.participations.filter((p) => p.room.status === "FINISHED");
  let wins = 0, losses = 0;
  for (const p of debates) {
    const votes = p.room.votes;
    if (!votes.length) continue;
    const scores = { PRO: 0, CON: 0 };
    for (const v of votes) {
      scores[v.persuasiveSide as "PRO" | "CON"]++;
      scores[v.evidenceSide as "PRO" | "CON"]++;
      scores[v.respectfulSide as "PRO" | "CON"]++;
    }
    const winner = scores.PRO > scores.CON ? "PRO" : scores.CON > scores.PRO ? "CON" : "TIE";
    if (winner === p.side) wins++;
    else if (winner !== "TIE") losses++;
  }

  return NextResponse.json({ ...user, stats: { wins, losses, totalDebates: user.participations.length, debatesCreated: user.createdRooms.length } });
}

const updateSchema = z.object({ affiliations: z.array(z.string()).max(3) });

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ username: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { username } = await params;
  if (session.user.name !== username) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const user = await prisma.user.update({
    where: { username },
    data: { affiliations: parsed.data.affiliations },
  });
  return NextResponse.json(user);
}
