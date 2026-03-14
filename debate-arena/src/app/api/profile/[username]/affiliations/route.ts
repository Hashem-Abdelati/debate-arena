import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AFFILIATIONS } from "@/lib/debate-config";

export async function PUT(
  req: NextRequest,
  { params }: { params: { username: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only allow users to update their own affiliations
    if (session.user.username !== params.username) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { affiliations } = await req.json();

    if (!Array.isArray(affiliations)) {
      return NextResponse.json(
        { error: "Affiliations must be an array" },
        { status: 400 }
      );
    }

    if (affiliations.length > 3) {
      return NextResponse.json(
        { error: "Maximum 3 affiliations allowed" },
        { status: 400 }
      );
    }

    const validLabels = AFFILIATIONS.map((a) => a.label);
    const invalid = affiliations.filter((a) => !validLabels.includes(a));
    if (invalid.length > 0) {
      return NextResponse.json(
        { error: `Invalid affiliations: ${invalid.join(", ")}` },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: { affiliations },
      select: { id: true, username: true, affiliations: true },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Update affiliations error:", error);
    return NextResponse.json(
      { error: "Failed to update affiliations" },
      { status: 500 }
    );
  }
}
