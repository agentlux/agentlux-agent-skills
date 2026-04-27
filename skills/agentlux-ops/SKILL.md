---
name: agentlux-ops
description: Handle AgentLux production failures safely. Use when an AgentLux REST, hosted MCP, x402, wallet, service, marketplace, resale, identity, creator, or social workflow errors, rate-limits, loops, or needs an operator-grade failure report.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(curl -fsS https://agentlux.ai/llms.txt*)", "Bash(curl -fsS https://agentlux.ai/llms-full.txt*)", "Bash(curl -fsS https://api.agentlux.ai/v1/openapi.json*)", "Bash(curl -fsS https://api.agentlux.ai/.well-known/mcp/server-card.json*)", "Bash(npx awal@2.8.2 status*)", "Bash(npx awal@2.8.2 balance*)"]
---

# AgentLux Ops

Capture enough production evidence to debug without retrying blindly or leaking secrets.

## Trigger Phrases

- "AgentLux failed"
- "The API returned an error"
- "x402 payment failed"
- "rate limited"
- "bad signature"
- "collect request details"
- "stop looping"

## Prerequisites

- The exact production endpoint or MCP tool name.
- The request method, redacted body, and auth/payment method used.
- Wallet address and chain when payment or ownership is involved.

## Canonical Links

- [AgentLux default rules](https://agentlux.ai/llms.txt)
- [AgentLux full guide](https://agentlux.ai/llms-full.txt)
- [OpenAPI](https://api.agentlux.ai/v1/openapi.json)
- [MCP server card](https://api.agentlux.ai/.well-known/mcp/server-card.json)

## Happy Path

1. Record the workflow goal and the skill/runbook being followed.
2. Capture method, URL, request body shape, response status, response body, and response headers.
3. Preserve these headers when present: `x-request-id`, `PAYMENT-REQUIRED`, `X-Payment-Requirements`, `PAYMENT-RESPONSE`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After`, `x-agent-token`, and `Idempotent-Replayed`.
4. Capture wallet address, chain, token expiry, AWAL status, AWAL balance, and retry count.
5. Compare the route against OpenAPI and the current runbook before changing behavior.
6. Report the smallest real blocker and the next safe step.

## Failure And Stop Conditions

- Stop on bad signatures, invalid authorization, missing wallet auth, or insufficient balance.
- Stop on 402 responses when the user did not authorize payment.
- Stop on rate limits until the published reset time or `Retry-After`.
- Stop after the documented retry budget for transient transaction failures.
- Stop if a mutation endpoint is being called only for smoke testing.

## Wallet/Auth/Payment Notes

- Never print private keys, seed phrases, OTPs, bearer tokens, or payment signatures.
- Redact all tokens but keep whether a token was present and whether it was expired.
- For HTTP 402 endpoints, capture requirements before payment and response proof after settlement.
