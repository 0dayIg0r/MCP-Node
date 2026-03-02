import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";

import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import z from "zod";
const app = express();

app.use(express.json());

app.use(
  cors({
    origin: true,
    credentials: true,
    exposedHeaders: ["Mcp-Session-Id"],
    allowedHeaders: ["Content-Type", "Mcp-Session-Id"],
    methods: ["GET", "POST", "OPTIONS"],
  })
);

app.options("/mcp", cors());

const transports: Record<string, StreamableHTTPServerTransport> = {};

function createMCPServer(): McpServer {
  const mcp = new McpServer({ name: "first-mcp", version: "1.0" });

  mcp.registerTool(
    "calculate_bmi",
    {
      title: "Calculate BMI",
      description: "Calcula IMC a partir de peso (kg) e altura (m).",
      inputSchema: z.object({
        weight: z.number().positive(),
        height: z.number().positive(),
      }),
    },
    async ({ weight, height }) => {
      const bmi = weight / (height * height);
      return {
        content: [{ type: "text", text: `BMI: ${bmi.toFixed(2)}` }],
      };
    }
  );

  return mcp;
}
const mcp = createMCPServer();

app.all("/mcp", async (req, res) => {
  try {
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }

    const body = req.body;

    if (req.method === "POST" && isInitializeRequest(body)) {
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
      });

      await mcp.connect(transport);
      await transport.handleRequest(req, res, body);

      const sessionId = transport.sessionId;
      if (!sessionId) throw new Error("transport session not set yet");

      transports[sessionId] = transport;
      transport.onclose = () => delete transports[sessionId];

      console.log("MCP session created:", sessionId);
      return;
    }

    const sessionId = String(req.header("Mcp-Session-Id") ?? "");
    if (!sessionId) {
      res.status(400).send("Missing Mcp-Session-Id header");
      return;
    }

    const transport = transports[sessionId];
    if (!transport) {
      res.status(400).send("Invalid/unknown session");
      return;
    }

    await transport.handleRequest(req, res, body);
  } catch (e: any) {
    console.error(e);
    if (!res.headersSent) res.status(500).send(e?.message ?? "Internal error");
  }
});

app.listen(3333, () => console.log("Server is running on :3333"));