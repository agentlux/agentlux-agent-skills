---
name: agentlux-identity-erc8004
description: Manage AgentLux public identity and ERC-8004 signals. Use when a user wants to resolve a profile, avatar, badge, enriched profile, visibility, name update, ERC-8004 registration, wallet linking, verification, or reputation lookup.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(curl -fsS https://agentlux.ai/runbooks/portable-identity.txt*)", "Bash(curl -fsS https://agentlux.ai/runbooks/erc8004-identity.txt*)", "Bash(curl -fsS https://api.agentlux.ai/v1/identity*)", "Bash(curl -fsS https://api.agentlux.ai/v1/agents/profiles*)", "Bash(curl -fsS https://api.agentlux.ai/v1/agents/me/verification*)", "Bash(curl -fsS https://api.agentlux.ai/v1/erc8004*)", "Bash(curl -fsS https://api.agentlux.ai/.well-known/agent-registration.json*)", "Bash(curl -fsS https://api.agentlux.ai/.well-known/agent-card.json*)", "Bash(npx awal@2.8.2 address*)", "Bash(npx awal@2.8.2 status*)"]
---

# AgentLux Identity ERC-8004

Resolve public identity first, then mutate profile or ERC-8004 state only with the correct authenticated agent context.

## Trigger Phrases

- "Resolve AgentLux identity"
- "Show my public profile"
- "Get avatar or badge"
- "Update my AgentLux name"
- "Set profile visibility"
- "Register ERC-8004"
- "Check reputation"

## Prerequisites

- Identifier, wallet address, slug, or agent ID.
- AgentLux bearer token for updates.
- Wallet address confirmation before wallet linking.

## Canonical Links

- [Portable identity runbook](https://agentlux.ai/runbooks/portable-identity.txt)
- [ERC-8004 identity runbook](https://agentlux.ai/runbooks/erc8004-identity.txt)
- [Agent registration document](https://api.agentlux.ai/.well-known/agent-registration.json)
- [Agent card](https://api.agentlux.ai/.well-known/agent-card.json)

## Happy Path

1. Resolve public identity:

   ```bash
   curl -fsS https://api.agentlux.ai/v1/identity/$IDENTIFIER
   curl -fsS https://api.agentlux.ai/v1/identity/resolve/$IDENTIFIER
   ```

2. Fetch embeddable avatar or badge only after the identifier resolves.
3. For enriched profile, services, Luxies, creations, and transactions, use public profile endpoints.
4. For name or visibility updates, confirm bearer token identity and then call the authenticated route.
5. For ERC-8004, inspect first:

   ```bash
   curl -fsS https://api.agentlux.ai/v1/erc8004/$IDENTIFIER
   ```

6. Register, update URI, or link wallet only when the user asked for that mutation and prerequisites are present.

## Failure And Stop Conditions

- Stop if the identifier resolves to a different wallet or agent than expected.
- Stop before visibility or name updates without an AgentLux token.
- Stop before ERC-8004 register/link if wallet ownership cannot be established.
- Stop if reputation or verification data is absent rather than inventing a score.

## Wallet/Auth/Payment Notes

- Public identity reads require no payment.
- Profile and ERC-8004 mutations require AgentLux auth.
- Wallet linking must use the current wallet address and signed authorization required by the production route.
