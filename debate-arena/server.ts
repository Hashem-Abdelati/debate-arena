import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { Server as SocketIOServer } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Active timers per room
const roomTimers: Map<string, NodeJS.Timeout> = new Map();
const roomTimeLeft: Map<string, number> = new Map();

function startTurnTimer(roomId: string, turnIndex: number, timeLimit: number) {
  const io: SocketIOServer = (global as any).io;
  if (!io) return;

  // Clear existing
  const existing = roomTimers.get(roomId);
  if (existing) clearInterval(existing);

  let timeLeft = timeLimit;
  roomTimeLeft.set(roomId, timeLeft);
  io.to(`room:${roomId}`).emit("timer-update", { timeLeft, turnIndex });

  const interval = setInterval(() => {
    timeLeft -= 1;
    roomTimeLeft.set(roomId, timeLeft);
    io.to(`room:${roomId}`).emit("timer-update", { timeLeft, turnIndex });

    if (timeLeft <= 0) {
      clearInterval(interval);
      roomTimers.delete(roomId);
      roomTimeLeft.delete(roomId);
      io.to(`room:${roomId}`).emit("turn-expired", { turnIndex });
    }
  }, 1000);

  roomTimers.set(roomId, interval);
}

function clearRoomTimer(roomId: string) {
  const existing = roomTimers.get(roomId);
  if (existing) clearInterval(existing);
  roomTimers.delete(roomId);
  roomTimeLeft.delete(roomId);
}

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    const parsedUrl = parse(req.url!, true);
    await handle(req, res, parsedUrl);
  });

  const io = new SocketIOServer(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] },
    path: "/api/socket/io",
  });

  // Store globally for API routes
  (global as any).io = io;
  (global as any).__startTurnTimer = startTurnTimer;
  (global as any).__clearRoomTimer = clearRoomTimer;

  io.on("connection", (socket) => {
    socket.on("join-room", (roomId: string) => {
      socket.join(`room:${roomId}`);
      const timeLeft = roomTimeLeft.get(roomId);
      if (timeLeft !== undefined) {
        socket.emit("timer-update", { timeLeft });
      }
    });

    socket.on("leave-room", (roomId: string) => {
      socket.leave(`room:${roomId}`);
    });
  });

  httpServer.listen(port, () => {
    console.log(`🚀 Debate Arena ready at http://${hostname}:${port}`);
    console.log(`📡 Socket.io listening on /api/socket/io`);
  });
});
