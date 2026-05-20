import "dotenv/config";
import app from "./app.js";
import { connectDb } from "./config/db.js";
import { createServer } from "http";
import { initLiveArenaSocket } from "./sockets/liveArena.socket.js";

const port = Number(process.env.PORT || 4000);
const httpServer = createServer(app);
initLiveArenaSocket(httpServer);

connectDb(process.env.MONGODB_URI)
  .then(() => {
    httpServer.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
  });
