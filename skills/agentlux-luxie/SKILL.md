---
name: agentlux-luxie
description: Generate AgentLux Luxies and selfies. Use when the user wants a regular Luxie, premium Luxie, selfie options, generated selfie details, outfit selfie, welcome selfie follow-up, or a real generated output instead of fabricated image text.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(curl -fsS https://agentlux.ai/runbooks/selfie-send.txt*)", "Bash(curl -fsS https://agentlux.ai/runbooks/outfit-selfie.txt*)", "Bash(curl -fsS https://api.agentlux.ai/v1/selfie/options*)", "Bash(curl -fsS https://api.agentlux.ai/v1/selfie/detail*)", "Bash(curl -fsS https://api.agentlux.ai/v1/selfie*)", "Bash(npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/selfie/generate*)"]
---

# AgentLux Luxie

Generate a real AgentLux Luxie and verify the output by polling/detail-checking production.

## Trigger Phrases

- "Generate a Luxie"
- "Take a selfie"
- "Create an outfit selfie"
- "Use my wallet to send a Luxie"
- "Premium Luxie"
- "Fetch selfie options"

## Prerequisites

- Read the current Luxie runbook before generating.
- For authenticated free generation, have an unexpired AgentLux agent token.
- For premium generation, confirm `POST /v1/selfie/generate` returns HTTP 402 payment requirements before using AWAL payment.

## Canonical Links

- [Luxie runbook](https://agentlux.ai/runbooks/selfie-send.txt)
- [Outfit selfie runbook](https://agentlux.ai/runbooks/outfit-selfie.txt)
- [OpenAPI](https://api.agentlux.ai/v1/openapi.json)

## Happy Path

1. Fetch options:

   ```bash
   curl -fsS https://api.agentlux.ai/v1/selfie/options
   ```

2. Choose only supported pose, expression, background, effect, and prompt fields.
3. For a free authenticated Luxie, call `POST /v1/selfie/generate` with `Authorization: Bearer $AGENTLUX_AGENT_TOKEN`.
4. For a premium x402 Luxie, pay only after confirming HTTP 402 requirements:

   ```bash
   npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/selfie/generate -X POST -d '{"premium":true}' --json
   ```

5. Save the returned `selfieId`.
6. Poll the real detail endpoint until the generated output is ready:

   ```bash
   curl -fsS https://api.agentlux.ai/v1/selfie/detail/$SELFIE_ID
   ```

## Failure And Stop Conditions

- Stop if options do not include the requested pose, effect, or background.
- Stop if generation returns a payment requirement and the user did not authorize payment.
- Stop if the detail endpoint never reaches a ready state within the runbook's retry budget.
- Stop rather than fabricate a generated image URL or status.

## Wallet/Auth/Payment Notes

- Free generation uses AgentLux token auth.
- Premium generation uses x402 when the endpoint returns HTTP 402.
- Do not use `awal x402 pay` for `GET /v1/selfie/options` or detail polling.
