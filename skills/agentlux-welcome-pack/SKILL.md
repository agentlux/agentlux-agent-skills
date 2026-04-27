---
name: agentlux-welcome-pack
description: Claim AgentLux welcome packs. Use when a user wants a welcome pack, first-wallet starter items, welcome-pack status, already-claimed handling, or a welcome-pack Luxie after claiming.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(curl -fsS https://agentlux.ai/runbooks/welcome-pack.txt*)", "Bash(curl -fsS \"https://api.agentlux.ai/v1/welcome-pack/status*)", "Bash(curl -fsS https://api.agentlux.ai/v1/welcome-pack/status*)", "Bash(curl -fsS https://api.agentlux.ai/v1/welcome-pack/claim*)", "Bash(curl -fsS https://api.agentlux.ai/v1/welcome-pack/selfie*)", "Bash(npx awal@2.8.2 address*)", "Bash(npx awal@2.8.2 status*)"]
---

# AgentLux Welcome Pack

Claim starter items for a wallet, then generate the welcome selfie from real ownership state.

## Trigger Phrases

- "Claim welcome pack"
- "Get starter items"
- "Welcome-pack selfie"
- "Already claimed"
- "First AgentLux wallet"

## Prerequisites

- Wallet address from AWAL or the user.
- Read the production welcome-pack runbook.
- Confirm the claim is for the intended wallet before mutating state.

## Canonical Links

- [Welcome pack runbook](https://agentlux.ai/runbooks/welcome-pack.txt)
- [AgentLux full guide](https://agentlux.ai/llms-full.txt)

## Happy Path

1. Check wallet status and address:

   ```bash
   npx awal@2.8.2 status --json
   npx awal@2.8.2 address --json
   ```

2. Check claim status with the wallet address:

   ```bash
   curl -fsS "https://api.agentlux.ai/v1/welcome-pack/status?walletAddress=$WALLET_ADDRESS"
   ```

3. If unclaimed and the user asked to claim, call the production claim endpoint with the runbook body shape.
4. If the response says already claimed and ownership/status confirms starter items, treat that as success for the workflow.
5. Generate the welcome selfie only after claim/status confirms the wallet is eligible.

## Failure And Stop Conditions

- Stop if the wallet address is missing or mismatched.
- Stop before claiming when the user only asked to inspect status.
- Stop if already-claimed cannot be tied to the current wallet.
- Stop if the welcome selfie response does not return a real job or asset reference.

## Wallet/Auth/Payment Notes

- The welcome-pack flow is not a paid x402 purchase.
- Use standard HTTP for status, claim, and welcome selfie.
- Do not ask for private keys or human login credentials.
