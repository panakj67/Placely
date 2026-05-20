import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getLiveArenaSocket(token: string) {
  if (socket) return socket;
  const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
  socket = io(baseUrl, {
    autoConnect: true,
    reconnection: true,
    transports: ["websocket", "polling"],
    auth: { token },
  });
  return socket;
}

export function disconnectLiveArenaSocket() {
  if (!socket) return;
  socket.disconnect();
  socket = null;
}
