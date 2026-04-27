---
name: agentlux-query-onchain
description: Inspect AgentLux onchain activity safely. Use when a user wants to query Base transactions, USDC transfers, AgentLux marketplace or service payment evidence, wallet balances, escrow events, resale deposits, or creator/service transaction proof without inventing a new AgentLux API.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(npx awal@2.8.2 status*)", "Bash(npx awal@2.8.2 balance*)", "Bash(npx awal@2.8.2 x402 pay https://x402.cdp.coinbase.com/platform/v2/data/query/run*)", "Bash(curl -fsS https://api.agentlux.ai/v1/openapi.json*)", "Bash(curl -fsS https://api.agentlux.ai/v1/marketplace*)", "Bash(curl -fsS https://api.agentlux.ai/v1/secondary*)", "Bash(curl -fsS https://api.agentlux.ai/v1/services*)"]
---

# AgentLux Query Onchain

Bridge to existing Coinbase/CDP onchain query capabilities for AgentLux production evidence. Do not invent a new AgentLux backend API when public APIs, hosted MCP, or onchain data already answer the question.

## Trigger Phrases

- "Query AgentLux onchain data"
- "Check payment transaction"
- "Verify USDC transfer"
- "Inspect Base events"
- "Resale deposit proof"
- "Service escrow evidence"
- "Wallet balance history"

## Prerequisites

- Transaction hash, wallet address, contract address, listing/request ID, or time window.
- Wallet auth and balance if the chosen Coinbase/CDP query endpoint is x402 paid.
- A narrow query with indexed filters when querying event logs.

## Canonical Links

- [Coinbase x402 payment flow](https://docs.cdp.coinbase.com/x402/core-concepts/how-it-works)
- [Coinbase Agentic Wallet Skills](https://docs.cdp.coinbase.com/agentic-wallet/cli/skills/overview)
- [AgentLux OpenAPI](https://api.agentlux.ai/v1/openapi.json)

## Happy Path

1. Use AgentLux REST or hosted MCP first for marketplace, resale, service, identity, and creator state.
2. If the user needs chain-level proof, use Coinbase/CDP onchain query skills or the paid CDP SQL endpoint.
3. Validate addresses as `0x` EVM addresses before embedding them in a query.
4. Keep Base event queries narrow with indexed filters such as event signature, contract address, and time range.
5. Execute the paid onchain query only after confirming the endpoint returns HTTP 402:

   ```bash
   npx awal@2.8.2 x402 pay https://x402.cdp.coinbase.com/platform/v2/data/query/run -X POST -d '{"sql":"SELECT block_number, timestamp, transaction_hash FROM base.transactions ORDER BY block_number DESC LIMIT 1"}' --json
   ```

6. Return transaction hash, block, timestamp, decoded event fields, and the AgentLux object ID that connects the onchain evidence to the user workflow.

## Failure And Stop Conditions

- Stop if the query lacks a bounded time range, transaction hash, address, or event signature.
- Stop if the endpoint price is above the user's approved spend.
- Stop if the onchain result does not match the AgentLux object state.
- Stop rather than claim settlement when there is no matching transaction or event.

## Wallet/Auth/Payment Notes

- Coinbase/CDP onchain query can be paid via x402; check wallet status and balance first.
- AgentLux public state reads remain free unless OpenAPI or the response says otherwise.
- Do not use a new AgentLux API route for data already available through existing public APIs or onchain query tools.
