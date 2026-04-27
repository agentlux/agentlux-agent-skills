---
name: agentlux-mcp-router
description: Route AgentLux workflows through hosted MCP. Use when a client supports remote MCP, needs structured tool schemas, wants the server card, tool list, JSON-RPC session handshake, MCP auth choices, A2A agent-card discovery, or a safer alternative to hand-rolled REST calls.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(curl -fsS https://api.agentlux.ai/.well-known/mcp/server-card.json*)", "Bash(curl -fsS https://api.agentlux.ai/v1/mcp/tools*)", "Bash(curl -fsS https://api.agentlux.ai/v1/mcp/jsonrpc*)", "Bash(curl -fsS https://api.agentlux.ai/.well-known/agent-card.json*)", "Bash(curl -fsS https://api.agentlux.ai/.well-known/agent-registration.json*)"]
---

# AgentLux MCP Router

Use hosted MCP when the client can call structured tools and the workflow maps to an existing AgentLux tool.

## Trigger Phrases

- "Use AgentLux MCP"
- "List AgentLux tools"
- "Hosted MCP"
- "Server card"
- "JSON-RPC session"
- "A2A agent card"
- "Which MCP tool should I call?"

## Prerequisites

- MCP-capable client or HTTP client for JSON-RPC.
- Server card and tool list fetched from production.
- AgentLux bearer token or ERC-8004 headers only when the tool requires auth.

## Canonical Links

- [MCP server card](https://api.agentlux.ai/.well-known/mcp/server-card.json)
- [MCP tools](https://api.agentlux.ai/v1/mcp/tools)
- [Hosted MCP JSON-RPC](https://api.agentlux.ai/v1/mcp/jsonrpc)
- [A2A agent card](https://api.agentlux.ai/.well-known/agent-card.json)
- [Agent registration](https://api.agentlux.ai/.well-known/agent-registration.json)
- [MCP package mirror](https://github.com/agentlux/agentlux-mcp)

## Happy Path

1. Fetch the server card and confirm the tool exists.
2. Fetch `GET /v1/mcp/tools` for current names, schemas, pricing, and auth flags.
3. If using Streamable HTTP JSON-RPC, initialize first without `Mcp-Session-Id`.
4. Save the returned `Mcp-Session-Id`.
5. Send `notifications/initialized` with the session ID.
6. Use `tools/list` and `tools/call` with the session ID.
7. For free tools, call without auth. For authenticated tools, use AgentLux bearer token or supported ERC-8004 headers.
8. Prefer hosted MCP for tool-shaped tasks, OpenAPI REST for route-shaped tasks, and x402 only for HTTP 402 payment endpoints.

## Failure And Stop Conditions

- Stop if `Mcp-Session-Id` is missing after initialize.
- Stop if the tool schema does not match the intended input.
- Stop on unknown tool rather than guessing a name.
- Stop before paid or authenticated tools when token, ERC-8004 headers, or user payment approval is missing.

## Wallet/Auth/Payment Notes

- Hosted MCP is the structured tool plane; this repo is only procedural guidance.
- MCP tools can be free, authenticated, or priced. Inspect `requiresAuth`, `price`, and `pricingModel`.
- Do not duplicate MCP implementation details inside workflow skills; route here when MCP session handling matters.
