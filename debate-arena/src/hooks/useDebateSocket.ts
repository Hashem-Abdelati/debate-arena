"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import type { RoomWithDetails, TurnConfig, UserPublic } from "@/types";
import type { ArgumentEntry } from "@prisma/client";
import { TURN_CONFIGS } from "@/lib/debate-config";

interface DebateState {
  room: RoomWithDetails | null;
  currentTurnIndex: number;
  timeRemaining: number | null;
  spectatorCount: number;
  isConnected: boolean;
  liveArguments: Array<ArgumentEntry & { user: UserPublic; turnIndex: number }>;
}

interface UseDebateSocketOptions {
  roomId: string;
  userId?: string;
}

export function useDebateSocket({ roomId, userId }: UseDebateSocketOptions) {
  const socketRef = useRef<Socket | null>(null);
  const [state, setState] = useState<DebateState>({
    room: null,
    currentTurnIndex: 0,
    timeRemaining: null,
    spectatorCount: 0,
    isConnected: false,
    liveArguments: [],
  });

  const connect = useCallback(() => {
    if (socketRef.current?.connected) return;

    const socket = io(
      process.env.NEXT_PUBLIC_SOCKET_URL || window.location.origin,
      {
        path: "/api/socketio",
        transports: ["websocket", "polling"],
      }
    );

    socketRef.current = socket;

    socket.on("connect", () => {
      setState((prev) => ({ ...prev, isConnected: true }));
      socket.emit("join-room", { roomId, userId });
    });

    socket.on("disconnect", () => {
      setState((prev) => ({ ...prev, isConnected: false }));
    });

    socket.on("room-state", ({ room }: { room: RoomWithDetails }) => {
      const liveArgs = room.turns
        .filter((t) => t.argument)
        .map((t) => ({
          ...(t.argument as ArgumentEntry & { user: UserPublic }),
          turnIndex: t.orderIndex,
        }));

      setState((prev) => ({
        ...prev,
        room,
        currentTurnIndex: room.currentTurnIndex,
        liveArguments: liveArgs,
      }));
    });

    socket.on(
      "debate-start",
      ({
        room,
        turns,
      }: {
        room: RoomWithDetails;
        turns: TurnConfig[];
      }) => {
        setState((prev) => ({
          ...prev,
          room,
          currentTurnIndex: 0,
          timeRemaining: turns[0]?.timeLimitSeconds || 90,
        }));
      }
    );

    socket.on(
      "turn-change",
      ({
        turnIndex,
        turnConfig,
        timeRemaining,
      }: {
        turnIndex: number;
        turnConfig: TurnConfig;
        timeRemaining: number | null;
      }) => {
        setState((prev) => ({
          ...prev,
          currentTurnIndex: turnIndex,
          timeRemaining:
            timeRemaining !== null ? timeRemaining : turnConfig?.timeLimitSeconds || 90,
        }));
      }
    );

    socket.on(
      "timer-tick",
      ({
        turnIndex,
        timeRemaining,
      }: {
        turnIndex: number;
        timeRemaining: number;
      }) => {
        setState((prev) => ({
          ...prev,
          timeRemaining,
          currentTurnIndex: turnIndex,
        }));
      }
    );

    socket.on(
      "argument-posted",
      ({
        argument,
        turnIndex,
      }: {
        argument: ArgumentEntry & { user: UserPublic };
        turnIndex: number;
      }) => {
        setState((prev) => ({
          ...prev,
          liveArguments: [
            ...prev.liveArguments.filter((a) => a.turnIndex !== turnIndex),
            { ...argument, turnIndex },
          ],
        }));
      }
    );

    socket.on("debate-end", ({ room }: { room: RoomWithDetails }) => {
      setState((prev) => ({
        ...prev,
        room,
        timeRemaining: 0,
      }));
    });

    socket.on(
      "spectator-update",
      ({ spectatorCount }: { spectatorCount: number }) => {
        setState((prev) => ({ ...prev, spectatorCount }));
      }
    );

    socket.on(
      "participant-joined",
      ({ participant }: { participant: any }) => {
        setState((prev) => {
          if (!prev.room) return prev;
          return {
            ...prev,
            room: {
              ...prev.room,
              participants: [
                ...prev.room.participants.filter(
                  (p) => p.id !== participant.id
                ),
                participant,
              ],
            },
          };
        });
      }
    );

    socket.on(
      "trigger-debate-start-server",
      ({ roomId: triggerRoomId }: { roomId: string }) => {
        if (triggerRoomId === roomId) {
          socket.emit("trigger-debate-start", { roomId });
        }
      }
    );
  }, [roomId, userId]);

  const submitArgument = useCallback(
    (content: string, turnId: string) => {
      if (!socketRef.current?.connected) return;
      socketRef.current.emit("submit-argument", {
        roomId,
        turnId,
        userId,
        content,
      });
    },
    [roomId, userId]
  );

  useEffect(() => {
    connect();
    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [connect]);

  const currentTurnConfig =
    state.currentTurnIndex < TURN_CONFIGS.length
      ? TURN_CONFIGS[state.currentTurnIndex]
      : null;

  return {
    ...state,
    currentTurnConfig,
    submitArgument,
    socket: socketRef.current,
  };
}
