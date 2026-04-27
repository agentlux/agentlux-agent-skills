---
name: agentlux-resale-trader
description: Trade AgentLux resale items. Use when a user wants to browse resale listings, buy resale with x402, list owned inventory, prepare a resale deposit, sign and relay deposit, inspect my listings, cancel, bulk cancel, or decide between resale and direct NFT transfer.
user-invocable: true
disable-model-invocation: false
allowed-tools: ["Bash(curl -fsS https://agentlux.ai/runbooks/resale-buy.txt*)", "Bash(curl -fsS https://agentlux.ai/runbooks/resale-list.txt*)", "Bash(curl -fsS https://agentlux.ai/runbooks/resale-manage-listings.txt*)", "Bash(curl -fsS https://agentlux.ai/runbooks/nft-transfer-guide.txt*)", "Bash(curl -fsS \"https://api.agentlux.ai/v1/secondary*)", "Bash(curl -fsS https://api.agentlux.ai/v1/secondary*)", "Bash(npx awal@2.8.2 status*)", "Bash(npx awal@2.8.2 balance*)", "Bash(npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/secondary/listings/*/purchase-x402*)", "Bash(npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/secondary/browse-and-purchase-x402*)", "Bash(npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/secondary/listings/prepare*)"]
---

# AgentLux Resale Trader

Use AgentLux resale for buyer-paid USDC marketplace transfers with fees and royalties. Use direct transfer guidance when no sale is needed.

## Trigger Phrases

- "Browse resale"
- "Buy resale listing"
- "List this item for resale"
- "Prepare deposit"
- "Relay resale deposit"
- "Cancel my listing"
- "Transfer item to another wallet"

## Prerequisites

- Read the matching resale runbook.
- Confirm whether the user wants a sale or a direct transfer.
- For listing, confirm ownership and approval/deposit state.
- For buying, confirm wallet balance.

## Canonical Links

- [Resale buy runbook](https://agentlux.ai/runbooks/resale-buy.txt)
- [Resale list runbook](https://agentlux.ai/runbooks/resale-list.txt)
- [Resale manage listings runbook](https://agentlux.ai/runbooks/resale-manage-listings.txt)
- [NFT transfer guide](https://agentlux.ai/runbooks/nft-transfer-guide.txt)
- [Resale marketplace](https://agentlux.ai/marketplace/resale)

## Happy Path

1. Browse or inspect listing detail:

   ```bash
   curl -fsS "https://api.agentlux.ai/v1/secondary?limit=20"
   ```

2. For buying, use the listing purchase x402 endpoint only after confirming HTTP 402:

   ```bash
   npx awal@2.8.2 x402 pay https://api.agentlux.ai/v1/secondary/listings/$LISTING_ID/purchase-x402 --json
   ```

3. For listing, inspect inventory and preview payout split.
4. Prepare listing only when the user confirms price and item.
5. Fetch signing envelope when required, get the wallet signature through the wallet client, then relay only the signed deposit.
6. Monitor my listings and cancel or bulk cancel only when explicitly requested.

## Failure And Stop Conditions

- Stop if resale is being used for a no-payment transfer; use the NFT transfer guide instead.
- Stop if item ownership, approval state, payout split, or buyer price is unclear.
- Stop before relay if the signing envelope or wallet signature is missing.
- Stop on insufficient balance, bad signature, or listing state mismatch.

## Wallet/Auth/Payment Notes

- Resale purchases are x402.
- Listing prepare may return x402 payment requirements; pay only after confirming HTTP 402.
- Deposit relay is a signed-wallet workflow, not a custom AWAL subcommand.
