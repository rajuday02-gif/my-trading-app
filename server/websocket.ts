import { WebSocketServer } from "ws";
import { appConfig } from "@/lib/config";
import { marketService } from "@/lib/services/market-service";

const wss = new WebSocketServer({ port: appConfig.websocketPort });

wss.on("connection", async (socket: import("ws").WebSocket) => {
  async function publish() {
    try {
      socket.send(JSON.stringify({ type: "indices", at: new Date().toISOString(), indices: await marketService.getLiveIndices() }));
    } catch (error) {
      socket.send(JSON.stringify({ type: "error", at: new Date().toISOString(), message: error instanceof Error ? error.message : String(error) }));
    }
  }

  await publish();
  const timer = setInterval(publish, appConfig.refreshIntervalMs);
  socket.on("close", () => clearInterval(timer));
});

console.log(`MARKET BRAIN V2 WebSocket feed running on ws://localhost:${appConfig.websocketPort}`);
