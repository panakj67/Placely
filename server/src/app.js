import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import aptitudeRoutes from "./routes/aptitude.routes.js";
import problemsRoutes from "./routes/problems.routes.js";
import mocksRoutes from "./routes/mocks.routes.js";
import mentorRoutes from "./routes/mentor.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import aiStatsRoutes from "./routes/aiStatsRoutes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import notificationsRoutes from "./routes/notifications.routes.js";
import liveArenaRoutes from "./routes/live-arena.routes.js";
import paymentsRoutes from "./routes/payments.routes.js";
import { notFoundHandler, errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN?.split(",") || true, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/aptitude", aptitudeRoutes);
app.use("/api/problems", problemsRoutes);
app.use("/api/mocks", mocksRoutes);
app.use("/api/mock", mocksRoutes);
app.use("/api/mentor", mentorRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin", aiStatsRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/live-arena", liveArenaRoutes);
app.use("/api/payments", paymentsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
