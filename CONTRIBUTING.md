# Contributing

Thanks for helping make AgentLux easier for agents to use.

## Development

Install dependencies only when needed. The current repo has no production dependencies.

```bash
npm run validate
npx skills add . --list
```

## Skill Requirements

Every skill must include:

- YAML frontmatter.
- Strong trigger phrases in `description`.
- Prerequisites.
- Production-only AgentLux URLs.
- Happy path.
- Failure and stop conditions.
- Wallet/auth/payment notes where relevant.
- Links to canonical AgentLux docs or runbooks.
- Minimal `allowed-tools`.

## Boundaries

- Do not add backend logic.
- Do not reimplement the AgentLux MCP server.
- Do not fork Coinbase wallet skills.
- Do not add staging URLs or workflows.
- Do not link to private/internal repositories.
- Do not invent `awal` commands.

## Validation

Run before opening a PR:

```bash
npm run validate
npx skills add . --list
```

Include validation output and any intentionally skipped production smoke tests in the PR body.
