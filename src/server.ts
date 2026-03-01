import express from "express";
import cors from "cors";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import { randomUUID } from "node:crypto";

const server = express();
server.use(express.json);
server.use(cors());

const mcp = new McpServer({ name: "first-mcp", version: "1.0" });

const transports: Record<string, StreamableHTTPServerTransport> = {};

server.get("/mcp", async (req, res) => {
  try {
    if (req.method === "POST" && isInitializeRequest(req.body)) {
      sessionIdGenerator: () => randomUUID();
    }

    const transport = new StreamableHTTPServerTransport();

    await mcp.connect(transport);

    await transport.handleRequest(req, res, req.body);

    const sessionId = transport.sessionId;

    if (!sessionId) {
      throw new Error("transport session not set yet");
    }

    transport.onclose = () => {
      delete transports[sessionId];
    };

    if (sessionId) transports[sessionId] = transport;

    return;
  } catch (e: any) {
    console.log(e.message);
  }
});

server.listen(3333, () => {
  console.log("Server is running");
});
