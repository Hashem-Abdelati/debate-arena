/**
 * Socket timer helpers - these are set up by server.ts at startup
 * and accessed by API routes via global scope.
 */

export function startTurnTimer(roomId: string, turnIndex: number, timeLimit: number) {
  const fn = (global as any).__startTurnTimer;
  if (fn) fn(roomId, turnIndex, timeLimit);
}

export function clearRoomTimer(roomId: string) {
  const fn = (global as any).__clearRoomTimer;
  if (fn) fn(roomId);
}

export function getIO() {
  return (global as any).io ?? null;
}
