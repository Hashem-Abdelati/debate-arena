# Debate Arena

A live multiplayer structured debate platform. Create debate rooms, pick a side, argue your case in timed rounds, and let spectators vote on the winner.

## Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS, shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: NextAuth v4 (credentials)
- **Realtime**: Socket.io (custom Next.js server)

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Clone & Install

```bash
git clone <repo>
cd debate-arena
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://youruser:yourpassword@localhost:5432/debate_arena"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-secret-here"
```

Generate a secret:
```bash
openssl rand -base64 32
```

### 3. Set Up Database

```bash
# Create database
createdb debate_arena

# Push schema
npm run db:push

# Seed with sample data
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Seeded Accounts

After running `npm run db:seed`, the following accounts are available:

| Username | Email | Password |
|---|---|---|
| alice_debates | alice@example.com | password123 |
| bob_argues | bob@example.com | password123 |
| carol_wins | carol@example.com | password123 |

---

## Features

### 🏠 Debate Lobby (/)
- Live feed of all debate rooms
- Status indicators: WAITING / LIVE / FINISHED
- Join Pro or Con directly from the feed
- Spectate any debate

### ⚔️ Debate Room (/debate/[id])
- Real-time updates via Socket.io
- Timed structured rounds:
  - Pro Opening (90s, 300 chars)
  - Con Opening (90s, 300 chars)
  - Pro Rebuttal (90s, 300 chars)
  - Con Rebuttal (90s, 300 chars)
  - Pro Closing (60s, 200 chars)
  - Con Closing (60s, 200 chars)
- Animated countdown timer
- Live transcript
- Auto-advance when time expires or argument submitted
- Spectator count

### 🗳️ Post-Debate Voting (/debate/[id]/results)
- Spectators vote on: Most Persuasive, Stronger Evidence, More Respectful
- Vote breakdown bars
- Winner announcement
- Full debate transcript

### 👤 User Profiles (/profile/[username])
- Win/loss stats
- Affiliation tags (up to 3)
- Recent debates
- Editable affiliations for own profile

---

## Architecture

```
debate-arena/
├── server.ts              # Custom Next.js + Socket.io server
├── prisma/
│   ├── schema.prisma      # DB schema
│   └── seed.ts            # Sample data
└── src/
    ├── app/               # Next.js App Router pages
    │   ├── api/           # REST API routes
    │   ├── feed/          # Debate lobby
    │   ├── create/        # Create debate form
    │   ├── debate/[id]/   # Live debate room
    │   │   └── results/   # Results page
    │   ├── profile/[u]/   # User profile
    │   ├── login/
    │   └── signup/
    ├── components/
    │   ├── debate/        # Debate-specific components
    │   ├── ui/            # shadcn/ui components
    │   └── providers/
    ├── lib/
    │   ├── auth.ts        # NextAuth config
    │   ├── prisma.ts      # DB client
    │   ├── socket-client.ts
    │   └── debate-config.ts
    └── types/             # TypeScript types
```

### Socket.io Events

| Event | Direction | Description |
|---|---|---|
| `join-room` | Client → Server | Subscribe to room updates |
| `leave-room` | Client → Server | Unsubscribe |
| `participant-join` | Client → Server | Join as PRO or CON |
| `submit-argument` | Client → Server | Submit debate argument |
| `participant-joined` | Server → Client | New participant joined |
| `debate-started` | Server → Client | Both sides filled, debate begins |
| `new-argument` | Server → Client | New argument submitted |
| `turn-changed` | Server → Client | Turn advanced |
| `timer-update` | Server → Client | Tick every second |
| `debate-finished` | Server → Client | Debate ended |
| `spectator-count` | Server → Client | Updated viewer count |

---

## Database Schema

```
User
  id, username, email, passwordHash, affiliations[], createdAt

DebateRoom
  id, claim, category, status, createdById, currentTurnIndex
  startedAt, finishedAt, createdAt

DebateParticipant
  id, roomId, userId, side (PRO|CON)

DebateTurn
  id, roomId, turnType, speakerSide, orderIndex
  timeLimitSeconds, characterLimit, completedAt

ArgumentEntry
  id, roomId, turnId, userId, content, createdAt

Vote
  id, roomId, voterId, persuasiveSide, evidenceSide, respectfulSide
```

---

## Deployment

### Build
```bash
npm run build
```

### Production
Set environment variables and run:
```bash
npm run start
```

The custom `server.ts` handles both Next.js and Socket.io on the same port.

### Database Migrations
```bash
npm run db:migrate
```

---

## What's Not Included (MVP Scope)

- AI judging / fallacy detection
- Toxicity filtering
- Ranking / leaderboards / ELO
- Matchmaking
- Audience chat
- Team debates
- Voice / video
- Cross-examination rounds
