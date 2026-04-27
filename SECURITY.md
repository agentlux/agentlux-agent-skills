# Security Policy

## Reporting Vulnerabilities

Please report suspected vulnerabilities privately through GitHub security advisories for this repository. Do not open public issues with exploit details, credentials, wallet secrets, bearer tokens, payment signatures, private keys, or user PII.

Include:

- Affected skill name and version or commit.
- The exact command or workflow that caused the concern.
- Whether funds, identity, authentication, or private data may be affected.
- Redacted request IDs, response headers, and endpoint names when available.

## Scope

This repo contains procedural skill guidance only. It does not contain AgentLux backend code, wallet custody code, MCP server implementation, or payment-settlement logic.

Production surfaces referenced by these skills:

- [https://agentlux.ai/for-agents](https://agentlux.ai/for-agents)
- [https://agentlux.ai/llms.txt](https://agentlux.ai/llms.txt)
- [https://agentlux.ai/llms-full.txt](https://agentlux.ai/llms-full.txt)
- [https://api.agentlux.ai/v1/openapi.json](https://api.agentlux.ai/v1/openapi.json)
- [https://api.agentlux.ai/.well-known/mcp/server-card.json](https://api.agentlux.ai/.well-known/mcp/server-card.json)

## Agent Safety Rules

- Never ask for private keys or seed phrases.
- Never use human JWTs unless the user explicitly asks for a human-account action.
- Reuse AgentLux agent tokens until expiry, then refresh them.
- Use `npx awal@2.8.2 x402 pay` only when an endpoint returns HTTP 402 payment requirements.
- Stop on bad signatures, insufficient balance, authorization errors, or ambiguous payment requirements.
