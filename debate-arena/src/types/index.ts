import { NextAuth } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      username: string;
      affiliations: string[];
    };
  }
  interface User {
    id: string;
    email: string;
    username: string;
    affiliations: string[];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    username: string;
    affiliations: string[];
  }
}

export type RoomStatus = "WAITING" | "LIVE" | "FINISHED";
export type Side = "PRO" | "CON";
export type TurnType = "OPENING" | "REBUTTAL" | "CLOSING";

export interface DebateUser {
  id: string;
  username: string;
  affiliations: string[];
}

export interface DebateParticipant {
  id: string;
  side: Side;
  user: DebateUser;
}

export interface ArgumentEntry {
  id: string;
  content: string;
  createdAt: string;
  userId: string;
  turnId: string;
  user: DebateUser;
  turn: {
    turnType: TurnType;
    speakerSide: Side;
    orderIndex: number;
  };
}

export interface DebateTurn {
  id: string;
  roomId: string;
  turnType: TurnType;
  speakerSide: Side;
  orderIndex: number;
  timeLimitSeconds: number;
  characterLimit: number;
  completedAt: string | null;
}

export interface DebateRoom {
  id: string;
  claim: string;
  category: string | null;
  status: RoomStatus;
  currentTurnIndex: number;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  createdBy: DebateUser;
  participants: DebateParticipant[];
  turns: DebateTurn[];
  arguments: ArgumentEntry[];
  _count?: { votes: number };
  spectatorCount?: number;
}

export interface VoteCount {
  persuasive: { PRO: number; CON: number };
  evidence: { PRO: number; CON: number };
  respectful: { PRO: number; CON: number };
}

// Socket events
export interface ServerToClientEvents {
  "room-updated": (room: Partial<DebateRoom>) => void;
  "debate-started": (data: { turns: DebateTurn[]; room: Partial<DebateRoom> }) => void;
  "new-argument": (arg: ArgumentEntry) => void;
  "turn-changed": (data: { turnIndex: number; turn: DebateTurn }) => void;
  "timer-update": (data: { secondsLeft: number; turnIndex: number }) => void;
  "debate-finished": (data: { finishedAt: string }) => void;
  "spectator-count": (count: number) => void;
  "participant-joined": (participant: DebateParticipant) => void;
  error: (msg: string) => void;
}

export interface ClientToServerEvents {
  "join-room": (roomId: string) => void;
  "leave-room": (roomId: string) => void;
  "submit-argument": (data: { roomId: string; content: string; userId: string; token: string }) => void;
}
