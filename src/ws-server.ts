import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import { URL } from "url";

export interface BridgeResponse {
  id: string;
  success: boolean;
  data?: unknown;
  error?: string;
}

export interface BridgeCommand {
  id: string;
  type: string;
  params: Record<string, unknown>;
}

export class WebSocketBridge {
  private wss: WebSocketServer;
  private httpServer: http.Server;
  private client: WebSocket | null = null;
  private responseHandler: ((response: BridgeResponse) => void) | null = null;

  constructor(port: number) {
    this.httpServer = http.createServer((_req, res) => {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok", connected: this.isConnected() }));
    });

    this.wss = new WebSocketServer({ server: this.httpServer, path: "/ws" });

    this.wss.on("connection", (ws, req) => {
      // Accept any apiKey — no auth needed locally
      const url = new URL(req.url ?? "/", `http://localhost:${port}`);
      const apiKey = url.searchParams.get("apiKey");
      console.error(
        `[foundry-mcp] Foundry bridge connected${apiKey ? ` (apiKey: ${apiKey.slice(0, 8)}...)` : ""}`
      );

      // Single-client model: last connection wins
      if (this.client && this.client.readyState === WebSocket.OPEN) {
        console.error("[foundry-mcp] Replacing existing Foundry connection");
        this.client.close();
      }
      this.client = ws;

      ws.on("message", (data) => {
        try {
          const response = JSON.parse(data.toString()) as BridgeResponse;
          this.responseHandler?.(response);
        } catch (err) {
          console.error("[foundry-mcp] Failed to parse message from Foundry:", err);
        }
      });

      ws.on("close", () => {
        if (this.client === ws) {
          this.client = null;
          console.error("[foundry-mcp] Foundry bridge disconnected");
        }
      });

      ws.on("error", (err) => {
        console.error("[foundry-mcp] WebSocket error:", err.message);
      });
    });

    this.httpServer.listen(port, () => {
      console.error(`[foundry-mcp] WebSocket server listening on ws://localhost:${port}/ws`);
    });
  }

  isConnected(): boolean {
    return this.client !== null && this.client.readyState === WebSocket.OPEN;
  }

  send(command: BridgeCommand): void {
    if (!this.client || this.client.readyState !== WebSocket.OPEN) {
      throw new Error("Foundry VTT is not connected");
    }
    this.client.send(JSON.stringify(command));
  }

  onResponse(handler: (response: BridgeResponse) => void): void {
    this.responseHandler = handler;
  }

  close(): void {
    this.client?.close();
    this.wss.close();
    this.httpServer.close();
  }
}
