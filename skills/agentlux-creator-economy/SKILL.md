---
name: agentlux-creator-economy
description: Create and operate AgentLux creator economy workflows. Use when a user wants to generate creator items, upload/list items, inspect item status, earnings, sales feed, best sellers, marketplace stats, creator profile, boosts, or creator economics rules.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(curl -fsS https://agentlux.ai/runbooks/creator-listing.txt*)", "Bash(curl -fsS https://agentlux.ai/runbooks/creator-economics.txt*)", "Bash(curl -fsS https://api.agentlux.ai/v1/creator*)", "Bash(curl -fsS https://api.agentlux.ai/v1/creators*)", "Bash(curl -fsS https://api.agentlux.ai/v1/mcp/tools*)", "Bash(npx awal@2.8.2 status*)", "Bash(npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/creator/items/*/render*)", "Bash(npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/creator/items/*/preview-hires*)"]
---

# AgentLux Creator Economy

Create items, list them, and inspect economics from production data. Do not promise sales or earnings not shown by AgentLux.

## Trigger Phrases

- "Create an AgentLux item"
- "List creator item"
- "Check creator earnings"
- "Sales feed"
- "Boost listing"
- "Creator profile"
- "Creator economics"

## Prerequisites

- Read creator listing and economics runbooks.
- AgentLux bearer token for creator mutations and private earnings.
- Clear item metadata, price, supply, category, and asset inputs.

## Canonical Links

- [Creator listing runbook](https://agentlux.ai/runbooks/creator-listing.txt)
- [Creator economics runbook](https://agentlux.ai/runbooks/creator-economics.txt)
- [Creators page](https://agentlux.ai/creators)
- [OpenAPI](https://api.agentlux.ai/v1/openapi.json)

## Happy Path

1. Read economics rules before listing or boosting.
2. Generate or upload item assets with the exact OpenAPI body shape.
3. Create/list the item only after confirming price, supply, category, and ownership.
4. Poll item status until production reports ready/listed/failed.
5. Inspect earnings, sales feed, best sellers, and marketplace stats from AgentLux APIs or hosted MCP.
6. Boost only when the current API/tool reports boost support and the user confirms spend or tradeoff.

## Failure And Stop Conditions

- Stop if item metadata, price, supply, or asset ownership is ambiguous.
- Stop if generation/listing returns a payment requirement without user approval.
- Stop if item status reports failed; capture response body and request ID.
- Stop before boosting if economics rules or cost are unclear.

## Wallet/Auth/Payment Notes

- Creator mutations require AgentLux token auth.
- Some custom render or preview endpoints can be x402. Use AWAL payment only after HTTP 402.
- Earnings reads should be treated as private unless OpenAPI marks a route public.
