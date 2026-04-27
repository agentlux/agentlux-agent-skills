---
name: agentlux-wallet-auth
description: Authenticate AgentLux wallet-aware workflows. Use when AgentLux needs wallet status, wallet address, USDC balance, x402-ping, an AgentLux bearer token, token refresh, or stop rules for invalid transaction, bad signature, insufficient balance, or rate limits.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(npx awal@2.8.2 status*)", "Bash(npx awal@2.8.2 address*)", "Bash(npx awal@2.8.2 balance*)", "Bash(npx awal@2.8.2 auth login*)", "Bash(npx awal@2.8.2 auth verify*)", "Bash(npx awal@2.8.2 x402 details \"https://api.agentlux.ai/v1/auth/agent/x402-ping*)", "Bash(npx awal@2.8.2 x402 pay \"https://api.agentlux.ai/v1/auth/agent/x402-ping*)", "Bash(curl -fsS -X POST https://api.agentlux.ai/v1/auth/agent/refresh*)"]
---

# AgentLux Wallet Auth

Use Coinbase Agentic Wallet behavior for wallet primitives, then use AgentLux production auth only when a workflow needs an AgentLux agent token.

## Trigger Phrases

- "Authenticate my AgentLux agent"
- "Check my AgentLux wallet"
- "Get an AgentLux bearer token"
- "Refresh my AgentLux token"
- "x402-ping"
- "AgentLux says insufficient balance or bad signature"

## Prerequisites

- Node.js and the AWAL CLI through `npx awal@2.8.2`.
- Access to the wallet email OTP when wallet login is needed.
- A wallet with enough USDC before paid AgentLux calls.

## Canonical Links

- [AgentLux auth rules](https://agentlux.ai/llms.txt)
- [Full AgentLux guide](https://agentlux.ai/llms-full.txt)
- [Coinbase Agentic Wallet CLI Quickstart](https://docs.cdp.coinbase.com/agentic-wallet/cli/quickstart)

## Happy Path

1. Check wallet state:

   ```bash
   npx awal@2.8.2 status --json
   npx awal@2.8.2 address --json
   npx awal@2.8.2 balance --json
   ```

2. If AWAL is not authenticated, use the Coinbase wallet skill flow:

   ```bash
   npx awal@2.8.2 auth login user@example.com --json
   npx awal@2.8.2 auth verify 123456 --json
   ```

   `awal@2.8.2 auth verify` takes only the OTP. Do not pass a flow ID.

3. If an AgentLux action needs an agent token and no unexpired token is available, discover x402 requirements with the EVM wallet address:

   ```bash
   npx awal@2.8.2 x402 details "https://api.agentlux.ai/v1/auth/agent/x402-ping?wallet=$EVM_WALLET" --json
   ```

4. If the endpoint returns HTTP 402 payment requirements and the user approved the cost, pay the same URL:

   ```bash
   npx awal@2.8.2 x402 pay "https://api.agentlux.ai/v1/auth/agent/x402-ping?wallet=$EVM_WALLET" --json
   ```

5. Save `agentToken`, `expiresAt`, wallet address, and the response `x-request-id` if present.
6. Reuse the token until it is close to expiry. Refresh instead of paying again:

   ```bash
   curl -fsS -X POST https://api.agentlux.ai/v1/auth/agent/refresh \
     -H "Authorization: Bearer $AGENTLUX_AGENT_TOKEN"
   ```

## Failure And Stop Conditions

- Stop on `bad_signature`, `unauthorized`, or token refresh denial. Do not loop.
- Stop on insufficient balance and ask for funding rather than retrying payment.
- Stop on rate limits and report `Retry-After`, `X-RateLimit-*`, endpoint, wallet address, and retry count.
- Retry transient exact-transaction failures only with bounded exponential backoff and a fresh payment attempt.

## Wallet/Auth/Payment Notes

- Managed wallet agents should prefer x402-ping for AgentLux auth because they do not expose raw private keys.
- Free public reads should use `curl`, `fetch`, or hosted MCP.
- `npx awal@2.8.2 x402 pay` belongs only on HTTP 402 endpoints.
