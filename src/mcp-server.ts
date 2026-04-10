import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { TOOLS } from "./tool-registry.js";
import type { CommandBridge } from "./bridge.js";

export function createMcpServer(bridge: CommandBridge): Server {
  const server = new Server(
    { name: "foundry-mcp-server", version: "1.0.0" },
    { capabilities: { tools: {} } }
  );

  // List all available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOLS.map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
    })),
  }));

  // Execute a tool by relaying to the Foundry bridge
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      const result = await bridge.execute(name, (args ?? {}) as Record<string, unknown>);

      // Handle image data from capture-scene and get-scene (screenshot)
      if (isImageResult(result)) {
        const { image, mimeType, ...rest } = result;
        const content: Array<{ type: string; text?: string; data?: string; mimeType?: string }> = [];

        // Include non-image data as text
        if (Object.keys(rest).length > 0) {
          content.push({ type: "text", text: JSON.stringify(rest, null, 2) });
        }

        // Include the image
        content.push({
          type: "image",
          data: image as string,
          mimeType: mimeType as string,
        });

        return { content };
      }

      // Check for nested screenshot in get-scene response
      if (isSceneWithScreenshot(result)) {
        const { screenshot, ...rest } = result;
        const { image, mimeType } = screenshot;
        const content: Array<{ type: string; text?: string; data?: string; mimeType?: string }> = [];

        content.push({ type: "text", text: JSON.stringify(rest, null, 2) });
        content.push({
          type: "image",
          data: image as string,
          mimeType: mimeType as string,
        });

        return { content };
      }

      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

function isImageResult(
  result: unknown
): result is Record<string, unknown> & { image: unknown; mimeType: unknown } {
  return (
    typeof result === "object" &&
    result !== null &&
    "image" in result &&
    "mimeType" in result
  );
}

function isSceneWithScreenshot(
  result: unknown
): result is Record<string, unknown> & {
  screenshot: { image: unknown; mimeType: unknown };
} {
  if (typeof result !== "object" || result === null || !("screenshot" in result))
    return false;
  const screenshot = (result as Record<string, unknown>).screenshot;
  return (
    typeof screenshot === "object" &&
    screenshot !== null &&
    "image" in screenshot &&
    "mimeType" in screenshot
  );
}
