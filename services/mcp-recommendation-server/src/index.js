import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new Server(
  { name: "mcp-recommendation-server", version: "0.0.1" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler("tools/list", async () => ({
  tools: [
    {
      name: "get_recommendations",
      description: "Get product recommendations for a user",
      inputSchema: {
        type: "object",
        properties: {
          userId: { type: "string", description: "The user ID" },
          limit: { type: "number", description: "Max results", default: 5 },
        },
        required: ["userId"],
      },
    },
  ],
}));

server.setRequestHandler("tools/call", async (request) => {
  if (request.params.name === "get_recommendations") {
    const { userId, limit = 5 } = request.params.arguments;
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            userId,
            recommendations: [],
            limit,
          }),
        },
      ],
    };
  }
  throw new Error(`Unknown tool: ${request.params.name}`);
});

const transport = new StdioServerTransport();
await server.connect(transport);
