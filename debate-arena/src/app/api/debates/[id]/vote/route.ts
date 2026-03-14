import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuth } from "@/lib/auth";
import { z } from "zod";

const voteSchema = z.object({
  persuasiveSide: z.enum(["PRO", "CON"]),
  evidenceSide: z.enum(["PRO", "CON"]),
  respectfulSide: z.enum(["PRO", "CON"]),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { persuasiveSide, evidenceSide, respectfulSide } = voteSchema.parse(body);

    const room = await prisma.debateRoom.findUnique({
      where: { id: params.id },
      include: { participants: true },
    });

    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
    if (room.status !== "FINISHED") return NextResponse.json({ error: "Debate not finished" }, { status: 400 });

    // Check voter isn't a participant
    const isParticipant = room.participants.some((p) => p.userId === session.user.id);
    if (isParticipant) return NextResponse.json({ error: "Participants cannot vote" }, { status: 400 });

    const vote = await prisma.vote.upsert({
      where: { roomId_voterId: { roomId: params.id, voterId: session.user.id } },
      create: {
        roomId: params.id,
        voterId: session.user.id,
        persuasiveSide,
        evidenceSide,
        respectfulSide,
      },
      update: { persuasiveSide, evidenceSide, respectfulSide },
    });

    return NextResponse.json(vote);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0].message }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to submit vote" }, { status: 500 });
  }
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getAuth();

  const votes = await prisma.vote.findMany({
    where: { roomId: params.id },
  });

  const result = {
    total: votes.length,
    persuasive: {
      PRO: votes.filter((v) => v.persuasiveSide === "PRO").length,
      CON: votes.filter((v) => v.persuasiveSide === "CON").length,
    },
    evidence: {
      PRO: votes.filter((v) => v.evidenceSide === "PRO").length,
      CON: votes.filter((v) => v.evidenceSide === "CON").length,
    },
    respectful: {
      PRO: votes.filter((v) => v.respectfulSide === "PRO").length,
      CON: votes.filter((v) => v.respectfulSide === "CON").length,
    },
    userVote: session
      ? votes.find((v) => v.voterId === session.user.id) || null
      : null,
  };

  return NextResponse.json(result);
}
