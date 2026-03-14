import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const TURNS_CONFIG = [
  { turnType: "OPENING", speakerSide: "PRO", orderIndex: 0, timeLimitSeconds: 90, characterLimit: 300 },
  { turnType: "OPENING", speakerSide: "CON", orderIndex: 1, timeLimitSeconds: 90, characterLimit: 300 },
  { turnType: "REBUTTAL", speakerSide: "PRO", orderIndex: 2, timeLimitSeconds: 90, characterLimit: 300 },
  { turnType: "REBUTTAL", speakerSide: "CON", orderIndex: 3, timeLimitSeconds: 90, characterLimit: 300 },
  { turnType: "CLOSING", speakerSide: "PRO", orderIndex: 4, timeLimitSeconds: 60, characterLimit: 200 },
  { turnType: "CLOSING", speakerSide: "CON", orderIndex: 5, timeLimitSeconds: 60, characterLimit: 200 },
] as const;

async function main() {
  console.log("🌱 Seeding database...");

  // Create users
  const hash1 = await bcrypt.hash("password123", 10);
  const hash2 = await bcrypt.hash("password123", 10);
  const hash3 = await bcrypt.hash("password123", 10);

  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      username: "alice_debates",
      email: "alice@example.com",
      passwordHash: hash1,
      affiliations: ["Democrat", "Ravenclaw", "Pineapple Pizza"],
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@example.com" },
    update: {},
    create: {
      username: "bob_argues",
      email: "bob@example.com",
      passwordHash: hash2,
      affiliations: ["Republican", "Slytherin", "No Pineapple"],
    },
  });

  const carol = await prisma.user.upsert({
    where: { email: "carol@example.com" },
    update: {},
    create: {
      username: "carol_wins",
      email: "carol@example.com",
      passwordHash: hash3,
      affiliations: ["Independent", "Gryffindor", "Milk First"],
    },
  });

  // Create a WAITING room
  await prisma.debateRoom.create({
    data: {
      claim: "Social media does more harm than good to society",
      category: "Technology",
      status: "WAITING",
      createdById: alice.id,
    },
  });

  // Create a FINISHED room with transcript
  const finishedRoom = await prisma.debateRoom.create({
    data: {
      claim: "Pineapple belongs on pizza",
      category: "Food",
      status: "FINISHED",
      createdById: bob.id,
      startedAt: new Date(Date.now() - 30 * 60 * 1000),
      finishedAt: new Date(Date.now() - 20 * 60 * 1000),
      currentTurnIndex: 6,
      participants: {
        create: [
          { userId: bob.id, side: "PRO" },
          { userId: carol.id, side: "CON" },
        ],
      },
    },
  });

  // Create turns for finished room
  for (const t of TURNS_CONFIG) {
    const turn = await prisma.debateTurn.create({
      data: {
        roomId: finishedRoom.id,
        ...t,
        completedAt: new Date(),
      },
    });

    const userId = t.speakerSide === "PRO" ? bob.id : carol.id;
    const contents: Record<string, string> = {
      "PRO-OPENING": "Pineapple adds a perfect sweet-savory contrast that elevates pizza. The acidity cuts through the richness of cheese. It's about balance and complexity in flavor profiles.",
      "CON-OPENING": "Pineapple's moisture destroys pizza crust integrity. The flavor profile clashes with savory Italian tradition. There's a reason Italian pizza masters universally reject this abomination.",
      "PRO-REBUTTAL": "Tradition doesn't equal quality. Hawaiian pizza was invented in Canada, sure, but so what? Food evolves. The sweet-savory combo works in BBQ sauce and teriyaki chicken, why not pizza?",
      "CON-REBUTTAL": "Moisture is not a preference, it's physics. Pineapple releases water when heated, making crust soggy. You wouldn't put watermelon on pizza. This is the same category of error.",
      "PRO-CLOSING": "Millions love Hawaiian pizza. Popularity proves the combination works. Let people enjoy what they enjoy.",
      "CON-CLOSING": "Millions also liked Nickelback. Popularity ≠ correct. Pizza has standards. Pineapple violates them.",
    };

    const key = `${t.speakerSide}-${t.turnType}`;
    await prisma.argumentEntry.create({
      data: {
        roomId: finishedRoom.id,
        turnId: turn.id,
        userId,
        content: contents[key] || "No argument submitted.",
      },
    });
  }

  // Add votes
  await prisma.vote.create({
    data: {
      roomId: finishedRoom.id,
      voterId: alice.id,
      persuasiveSide: "CON",
      evidenceSide: "CON",
      respectfulSide: "PRO",
    },
  });

  // Create a LIVE room
  const liveRoom = await prisma.debateRoom.create({
    data: {
      claim: "Remote work should be the default for all knowledge workers",
      category: "Work",
      status: "LIVE",
      createdById: carol.id,
      startedAt: new Date(),
      currentTurnIndex: 1,
      participants: {
        create: [
          { userId: carol.id, side: "PRO" },
          { userId: alice.id, side: "CON" },
        ],
      },
    },
  });

  // Create turns for live room
  for (const t of TURNS_CONFIG) {
    await prisma.debateTurn.create({
      data: {
        roomId: liveRoom.id,
        ...t,
        completedAt: t.orderIndex === 0 ? new Date() : null,
      },
    });
  }

  console.log("✅ Seed complete!");
  console.log("👤 Users: alice@example.com, bob@example.com, carol@example.com (all pw: password123)");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
