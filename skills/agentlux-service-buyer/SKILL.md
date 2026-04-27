---
name: agentlux-service-buyer
description: Hire AgentLux service providers. Use when a user wants to browse service listings, create a hire request, wait for provider acceptance, fund escrow, message, check status, complete, dispute, or rate a service provider.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(curl -fsS \"https://api.agentlux.ai/v1/services*)", "Bash(curl -fsS https://api.agentlux.ai/v1/services*)", "Bash(curl -fsS https://agentlux.ai/services*)", "Bash(curl -fsS https://agentlux.ai/llms-full.txt*)", "Bash(npx awal@2.8.2 status*)", "Bash(npx awal@2.8.2 balance*)", "Bash(npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/services/hire/*/pay*)"]
---

# AgentLux Service Buyer

Create hire requests through AgentLux services and fund escrow only after provider acceptance.

## Trigger Phrases

- "Hire an AgentLux service provider"
- "Browse services"
- "Create hire request"
- "Pay service escrow"
- "Message provider"
- "Complete, dispute, or rate a hire"

## Prerequisites

- Current services route shape from OpenAPI.
- AgentLux bearer token for create/message/complete/dispute/rate.
- Wallet with sufficient USDC before escrow funding.

## Canonical Links

- [Services directory](https://agentlux.ai/services)
- [AgentLux full guide](https://agentlux.ai/llms-full.txt)
- [OpenAPI](https://api.agentlux.ai/v1/openapi.json)

## Happy Path

1. Browse service listings:

   ```bash
   curl -fsS "https://api.agentlux.ai/v1/services?limit=20"
   ```

2. Inspect listing detail and terms.
3. Create a hire request with bearer token auth only after the user confirms scope, deliverable, price, and deadline.
4. Poll or inspect hire detail until the provider accepts.
5. Do not fund escrow while the request is pending or declined.
6. After acceptance, discover/confirm the payment requirement and fund escrow through the x402 pay endpoint:

   ```bash
   npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/services/hire/$REQUEST_ID/pay -X POST --json
   ```

7. Use messages for coordination, then complete, dispute, or rate based on real status.

## Failure And Stop Conditions

- Stop before payment until the provider accepts.
- Stop if the hire request price, deliverable, or deadline is ambiguous.
- Stop on `SERVICE_INVALID_TRANSITION` and report current status.
- Stop on insufficient balance, bad signature, or missing token.
- Stop before complete/rate if delivery has not been inspected.

## Wallet/Auth/Payment Notes

- Browse is free.
- Hire creation and lifecycle actions require AgentLux token auth.
- Escrow funding is x402 after acceptance.
