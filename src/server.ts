import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import z from "zod";

const server = new McpServer({
  name: "Hello World MCP Server",
  description: 'A simple MCP server that responds with "Hello, World!"',
  version: "1.0.0",
});

const transport = new StdioServerTransport();
await server.connect(transport);

server.registerTool(
  "calculate_bmi",
  {
    title: "Calculate BMI",
    description: "Calculate Body Mass Index (BMI) from weight and height.",
    inputSchema: z.object({
      weight: z.number().positive().describe("Weight in kilograms"),
      height: z.number().positive().describe("Height in meters"),
    }),
  },
  async ({ weight, height }) => {
    // proteção extra (além do zod)
    if (height <= 0) {
      return {
        isError: true,
        content: [{ type: "text", text: "Height must be > 0." }],
      };
    }

    const bmi = weight / (height * height);

    return {
      content: [{ type: "text", text: `BMI: ${bmi.toFixed(2)}` }],
    };
  },
);

await server.connect(transport);
