import { Server } from "socket.io";
import { verifyAccessToken } from "../config/tokens.js";
import { User } from "../models/User.js";

let ioInstance = null;

export function initLiveArenaSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: { origin: process.env.CORS_ORIGIN?.split(",") || true, credentials: true },
    transports: ["websocket", "polling"],
  });

  ioInstance.use(async (socket, next) => {
    try {
      const raw = socket.handshake.auth?.token || "";
      const token = raw.startsWith("Bearer ") ? raw.slice(7) : raw;
      if (!token) return next(new Error("Unauthorized"));
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub).lean();
      if (!user) return next(new Error("Unauthorized"));
      socket.user = { id: String(user._id), fullName: user.fullName || null, email: user.email || null };
      return next();
    } catch {
      return next(new Error("Unauthorized"));
    }
  });

  ioInstance.on("connection", (socket) => {
    socket.on("live:join-room", (payload) => {
      const liveTestId = String(payload?.liveTestId || "");
      if (!liveTestId) return;
      socket.join(`live-test:${liveTestId}`);
      socket.emit("live:joined-room", { liveTestId, userId: socket.user.id });
    });

    socket.on("live:heartbeat", () => {
      socket.emit("live:heartbeat:ack", { now: new Date().toISOString() });
    });
  });

  return ioInstance;
}

export function getLiveArenaIo() {
  if (!ioInstance) throw new Error("Socket.IO not initialized");
  return ioInstance;
}
