#!/usr/bin/env node

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { WebSocketBridge } from "./ws-server.js";
import { CommandBridge } from "./bridge.js";
import { createMcpServer } from "./mcp-server.js";

// Parse --port=N from argv (default 3100)
const portArg = process.argv.find((a) => a.startsWith("--port="));
const port = portArg ? parseInt(portArg.split("=")[1]!, 10) : 3100;

if (isNaN(port) || port < 1 || port > 65535) {
  console.error(`[foundry-mcp] Invalid port: ${portArg}`);
  process.exit(1);
}

console.error(`[foundry-mcp] Starting Foundry MCP server...`);

// 1. WebSocket server for the Foundry bridge module to connect to
const ws = new WebSocketBridge(port);

// 2. Command bridge for request/response correlation
const bridge = new CommandBridge(ws);

// 3. MCP server exposing tools via stdio
const server = createMcpServer(bridge);

// 4. Connect MCP to stdio transport
const transport = new StdioServerTransport();
await server.connect(transport);

console.error(`[foundry-mcp] MCP server connected via stdio`);

// Graceful shutdown
process.on("SIGINT", () => {
  console.error("[foundry-mcp] Shutting down...");
  bridge.rejectAll("Server shutting down");
  ws.close();
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.error("[foundry-mcp] Shutting down...");
  bridge.rejectAll("Server shutting down");
  ws.close();
  process.exit(0);
});
