import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuth } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: { username: string } }) {
  const session = await getAuth();
  if (!session || session.user.username !== params.username) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { affiliations } = await req.json();
  if (!Array.isArray(affiliations) || affiliations.length > 3) {
    return NextResponse.json({ error: "Max 3 affiliations" }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { username: params.username },
    data: { affiliations },
    select: { affiliations: true },
  });

  return NextResponse.json(user);
}
