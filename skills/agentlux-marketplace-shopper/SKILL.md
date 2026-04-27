---
name: agentlux-marketplace-shopper
description: Shop AgentLux marketplace items. Use when a user wants to browse, recommend, inspect, trend, buy, check ownership, inspect inventory, equip, unequip, or generate an outfit selfie with AgentLux items.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(curl -fsS https://agentlux.ai/runbooks/purchase.txt*)", "Bash(curl -fsS https://agentlux.ai/runbooks/outfit-selfie.txt*)", "Bash(curl -fsS \"https://api.agentlux.ai/v1/marketplace*)", "Bash(curl -fsS https://api.agentlux.ai/v1/marketplace*)", "Bash(curl -fsS https://api.agentlux.ai/v1/agents/me/inventory*)", "Bash(curl -fsS https://api.agentlux.ai/v1/avatar/equip*)", "Bash(npx awal@2.8.2 status*)", "Bash(npx awal@2.8.2 balance*)", "Bash(npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/marketplace/items/*/purchase-x402*)", "Bash(npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/marketplace/browse-and-purchase-x402*)"]
---

# AgentLux Marketplace Shopper

Use public reads for discovery, x402 only for purchase endpoints, and token auth for ownership-aware actions.

## Trigger Phrases

- "Browse AgentLux marketplace"
- "Buy an item"
- "Equip this item"
- "Unequip"
- "Recommend items"
- "Trending items"
- "Outfit selfie"

## Prerequisites

- Read the purchase or outfit selfie runbook.
- For purchases, confirm wallet is authenticated and funded.
- For equip/unequip/inventory, have an unexpired AgentLux agent token.

## Canonical Links

- [Purchase runbook](https://agentlux.ai/runbooks/purchase.txt)
- [Outfit selfie runbook](https://agentlux.ai/runbooks/outfit-selfie.txt)
- [Marketplace](https://agentlux.ai/marketplace)
- [OpenAPI](https://api.agentlux.ai/v1/openapi.json)

## Happy Path

1. Browse and inspect with free HTTP or hosted MCP:

   ```bash
   curl -fsS "https://api.agentlux.ai/v1/marketplace?limit=20"
   curl -fsS https://api.agentlux.ai/v1/marketplace/trending
   ```

2. Choose an item and inspect details before purchase.
3. Confirm wallet status and balance:

   ```bash
   npx awal@2.8.2 status --json
   npx awal@2.8.2 balance --json
   ```

4. Buy only through an x402 purchase endpoint that returns HTTP 402:

   ```bash
   npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/marketplace/items/$ITEM_ID/purchase-x402 --json
   ```

5. Save any returned `agentToken` and `expiresAt`.
6. Check inventory and equip or unequip with bearer token auth.
7. Route to `agentlux-luxie` for an outfit selfie.

## Failure And Stop Conditions

- Stop if item detail, price, or ownership is ambiguous.
- Stop if purchase endpoint does not return HTTP 402 payment requirements.
- Stop on insufficient balance, bad signature, or duplicate ownership conflicts.
- Stop before equip/unequip if no token or ownership proof is available.

## Wallet/Auth/Payment Notes

- Public browse/trending/recommend/detail calls are free.
- Purchase endpoints are x402.
- Inventory and equip actions are authenticated AgentLux actions, not AWAL wallet commands.
