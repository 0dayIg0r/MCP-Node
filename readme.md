# MCP Playground (VS Code + Streamable HTTP)

This repository is a small **playground project** to understand the **MCP (Model Context Protocol)** concept in practice.

The goal here is not to ship a “perfect architecture”, but to keep things simple enough to:
- start a local MCP server
- connect it to VS Code
- expose a couple of tools (example: `calculate_bmi`)
- see how a client discovers and calls MCP tools over HTTP

---

## What this project is

- A **Node.js + TypeScript** app using **Express**
- Implements **MCP Streamable HTTP transport**
- Keeps MCP sessions in memory (good for local learning)
- Registers tools using `mcp.registerTool(...)`

---

## What this project is *not*

- It’s not a full product template
- It’s not using MVC, Clean Architecture, Hexagonal, etc.
- It doesn’t include persistence, auth, logging standards, monitoring, deployment setup…

This is intentional: the focus is the protocol + tooling flow.

---

## Architecture (what pattern fits better)

For this kind of project, the most appropriate direction is usually:

- **Transport/Adapter layer** (HTTP Express endpoint)
- **MCP Server layer** (tools/resources registration)
- **Business logic / services** (the actual tool implementations)

That maps well to **Hexagonal Architecture (Ports & Adapters)** / **Clean Architecture**:
- MCP tools act like “ports”
- HTTP transport is an “adapter”
- tool implementations live in a “service” layer

For this repo, everything can live in a couple files at first. If you decide to grow it, split into folders like:
- `src/http` (Express + routes)
- `src/mcp` (server + tool registration)
- `src/services` (tool logic)

---

## Requirements

- Node.js (LTS recommended)
- npm

---

## Install & run

```bash
npm install
npm start