#!/usr/bin/env node

import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const requiredSkills = [
  'agentlux-start',
  'agentlux-wallet-auth',
  'agentlux-ops',
  'agentlux-luxie',
  'agentlux-welcome-pack',
  'agentlux-marketplace-shopper',
  'agentlux-service-buyer',
  'agentlux-service-provider',
  'agentlux-resale-trader',
  'agentlux-identity-erc8004',
  'agentlux-creator-economy',
  'agentlux-social-growth',
  'agentlux-mcp-router',
  'agentlux-query-onchain',
];

const forbiddenTextPatterns = [
  { pattern: /https?:\/\/[^)\s"']*staging[^)\s"']*/i, reason: 'staging URL' },
  { pattern: /agentlux-staging|staging\.agentlux|api-staging\.agentlux/i, reason: 'staging AgentLux host' },
  { pattern: /localhost|127\.0\.0\.1|0\.0\.0\.0/i, reason: 'local URL reference' },
  { pattern: /base-sepolia|sepolia|testnet/i, reason: 'non-production chain reference' },
  { pattern: /github\.com\/aaron-schnieder\/agentlux/i, reason: 'private repo link' },
  { pattern: /github\.com\/agentlux\/agentlux(?=$|[\s)'"#/?])/i, reason: 'private repo link' },
  { pattern: /aaron-schnieder\/agentlux/i, reason: 'private repo reference' },
  { pattern: /\bagentlux\/agentlux(?=$|[\s)'"#/?])/i, reason: 'private repo reference' },
  { pattern: /\/Users\/aaronschnieder\/Code\/agentlux(?!-public)/i, reason: 'private local path' },
];

const forbiddenAllowedTools = [
  /\bBash\(\*\)/,
  /\bBash\(curl \*\)/,
  /\bBash\(npx \*\)/,
  /\bBash\(rm\b/,
  /\bBash\(sudo\b/,
  /\bBash\(git\b/,
  /\bBash\(gh\b/,
  /\bWrite\b/,
  /\bEdit\b/,
  /\bapply_patch\b/,
  /\bRead\(\*\)/,
];

const allowedAwalCommands = [
  /^status(\s|$)/,
  /^balance(\s|$)/,
  /^address(\s|$)/,
  /^show(\s|$)/,
  /^auth login(\s|$)/,
  /^auth verify(\s|$)/,
  /^send(\s|$)/,
  /^trade(\s|$)/,
  /^x402 bazaar search(\s|$)/,
  /^x402 bazaar list(\s|$)/,
  /^x402 details(\s|$)/,
  /^x402 pay(\s|$)/,
  /^quit(\s|$)/,
  /^telemetry (enable|disable)(\s|$)/,
  /^persistence (enable|disable)(\s|$)/,
];

const agentluxX402AllowedTools = [
  /^Bash\(npx awal@2\.8\.2 x402 pay "?https:\/\/api\.agentlux\.ai\/v1\/auth\/agent\/x402-ping/,
  /^Bash\(npx awal@2\.8\.2 x402 pay https:\/\/api\.agentlux\.ai\/v1\/marketplace\/items\/\*\/purchase-x402/,
  /^Bash\(npx awal@2\.8\.2 x402 pay https:\/\/api\.agentlux\.ai\/v1\/marketplace\/browse-and-purchase-x402/,
  /^Bash\(npx awal@2\.8\.2 x402 pay https:\/\/api\.agentlux\.ai\/v1\/selfie\/generate/,
  /^Bash\(npx awal@2\.8\.2 x402 pay https:\/\/api\.agentlux\.ai\/v1\/services\/hire\/\*\/pay/,
  /^Bash\(npx awal@2\.8\.2 x402 pay https:\/\/api\.agentlux\.ai\/v1\/secondary\/listings\/\*\/purchase-x402/,
  /^Bash\(npx awal@2\.8\.2 x402 pay https:\/\/api\.agentlux\.ai\/v1\/secondary\/browse-and-purchase-x402/,
  /^Bash\(npx awal@2\.8\.2 x402 pay https:\/\/api\.agentlux\.ai\/v1\/secondary\/listings\/prepare/,
  /^Bash\(npx awal@2\.8\.2 x402 pay https:\/\/api\.agentlux\.ai\/v1\/creator\/items\/\*\/render/,
  /^Bash\(npx awal@2\.8\.2 x402 pay https:\/\/api\.agentlux\.ai\/v1\/creator\/items\/\*\/preview-hires/,
];

const errors = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    if (entry.isDirectory()) files.push(...await walk(path));
    if (entry.isFile()) files.push(path);
  }
  return files;
}

function parseFrontmatter(content, file) {
  if (!content.startsWith('---\n')) {
    errors.push(`${file}: missing YAML frontmatter`);
    return null;
  }

  const end = content.indexOf('\n---', 4);
  if (end === -1) {
    errors.push(`${file}: unterminated YAML frontmatter`);
    return null;
  }

  const raw = content.slice(4, end).trim();
  const fields = new Map();
  for (const line of raw.split('\n')) {
    const match = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (match) fields.set(match[1], match[2]);
  }
  return { raw, fields };
}

function validateFrontmatter(content, file, skillName) {
  const parsed = parseFrontmatter(content, file);
  if (!parsed) return;

  for (const key of ['name', 'description', 'user-invocable', 'disable-model-invocation', 'allowed-tools']) {
    if (!parsed.fields.has(key)) errors.push(`${file}: missing frontmatter field "${key}"`);
  }

  const name = parsed.fields.get('name')?.replace(/^["']|["']$/g, '');
  if (name !== skillName) errors.push(`${file}: frontmatter name "${name}" does not match directory "${skillName}"`);

  const description = parsed.fields.get('description') || '';
  if (description.length < 80 || !/Use when/i.test(description)) {
    errors.push(`${file}: description must be trigger-rich and include "Use when"`);
  }

  const allowedTools = parsed.fields.get('allowed-tools') || '';
  if (!allowedTools.startsWith('[') || !allowedTools.endsWith(']')) {
    errors.push(`${file}: allowed-tools must be a JSON-style inline array`);
  }
  const parsedAllowedTools = parseAllowedTools(allowedTools, file);
  for (const pattern of forbiddenAllowedTools) {
    if (pattern.test(allowedTools)) {
      errors.push(`${file}: broad or dangerous allowed-tools entry matches ${pattern}`);
    }
  }
  validateAllowedToolScope(parsedAllowedTools, file);
  validateDocumentedCommandsCovered(content, parsedAllowedTools, file);
}

function stripCodeFences(content) {
  return content.replace(/```[\s\S]*?```/g, '');
}

function stripFrontmatter(content) {
  if (!content.startsWith('---\n')) return content;
  const end = content.indexOf('\n---', 4);
  return end === -1 ? content : content.slice(end + 4);
}

function validateForbiddenText(content, file) {
  for (const { pattern, reason } of forbiddenTextPatterns) {
    if (pattern.test(content)) errors.push(`${file}: forbidden ${reason}`);
  }
}

function validateAwalCommands(content, file) {
  const searchable = stripFrontmatter(content);
  const matches = searchable.matchAll(/\bnpx\s+(?:--yes\s+)?awal(?:@([0-9]+\.[0-9]+\.[0-9]+))?\s+([^\n`]+)/g);
  for (const match of matches) {
    const version = match[1];
    const args = match[2].trim().replace(/\s+#.*$/, '');
    if (version !== '2.8.2') {
      errors.push(`${file}: AWAL command must pin npx awal@2.8.2`);
      continue;
    }
    if (/^auth verify\s+<flowId>|^auth verify\s+<flow-id>|^auth verify\s+\S+\s+<otp>|^auth verify\s+\S+\s+\d{6}/i.test(args)) {
      errors.push(`${file}: fake AWAL auth verify shape; awal@2.8.2 verify takes only OTP`);
    }
    if (!allowedAwalCommands.some((pattern) => pattern.test(args))) {
      errors.push(`${file}: fake or unsupported AWAL command "npx awal@2.8.2 ${args}"`);
    }
    if (/x402 pay\s+https:\/\/api\.agentlux\.ai\/v1\/(?:mcp\/tools|marketplace(?:\s|$)|selfie\/options|welcome-pack\/status|services(?:\s|$)|identity|erc8004)/.test(args)) {
      errors.push(`${file}: x402 pay used against a free/read endpoint`);
    }
  }
}

function validateSkillBody(content, file) {
  const body = content.slice(content.indexOf('\n---', 4) + 4);
  for (const heading of ['Prerequisites', 'Canonical Links', 'Happy Path', 'Failure And Stop Conditions']) {
    if (!new RegExp(`^## ${heading}$`, 'm').test(body)) {
      errors.push(`${file}: missing "## ${heading}" section`);
    }
  }
  if (!/https:\/\/agentlux\.ai\/|https:\/\/api\.agentlux\.ai\//.test(body)) {
    errors.push(`${file}: missing production AgentLux URL`);
  }
  if (!/Wallet|Auth|Payment|Token/i.test(body)) {
    errors.push(`${file}: missing wallet/auth/payment note`);
  }
}

function parseAllowedTools(raw, file) {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === 'string')) {
      errors.push(`${file}: allowed-tools must parse as an array of strings`);
      return [];
    }
    return parsed;
  } catch (error) {
    errors.push(`${file}: allowed-tools is not valid JSON: ${error.message}`);
    return [];
  }
}

function validateAllowedToolScope(allowedTools, file) {
  for (const tool of allowedTools) {
    if (/^Bash\(curl https:\/\//.test(tool)) {
      errors.push(`${file}: curl allowed-tool must match documented curl -fsS prefix`);
    }
    if (/^Bash\(npx awal@2\.8\.2 x402 pay https:\/\/api\.agentlux\.ai\/v1\//.test(tool) || /^Bash\(npx awal@2\.8\.2 x402 pay "https:\/\/api\.agentlux\.ai\/v1\//.test(tool)) {
      if (!agentluxX402AllowedTools.some((pattern) => pattern.test(tool))) {
        errors.push(`${file}: x402 pay allowed-tool is too broad or not a known AgentLux payment endpoint: ${tool}`);
      }
    }
  }
}

function extractDocumentedCommands(content) {
  const commands = [];
  for (const block of content.matchAll(/```(?:bash|sh|shell)?\n([\s\S]*?)```/g)) {
    const lines = block[1].split('\n');
    for (const line of lines) {
      const trimmed = line.trim().replace(/\s+\\$/, '');
      if (/^(curl|npx awal@2\.8\.2)\b/.test(trimmed)) {
        commands.push(trimmed);
      }
    }
  }
  return commands;
}

function globToRegExp(pattern) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  return new RegExp(`^${escaped}$`);
}

function commandMatchesAllowedTool(command, tool) {
  const match = tool.match(/^Bash\((.*)\)$/);
  if (!match) return false;
  const pattern = match[1];
  if (pattern.includes('*')) return globToRegExp(pattern).test(command);
  return command === pattern;
}

function validateDocumentedCommandsCovered(content, allowedTools, file) {
  for (const command of extractDocumentedCommands(content)) {
    if (!allowedTools.some((tool) => commandMatchesAllowedTool(command, tool))) {
      errors.push(`${file}: documented command is not covered by allowed-tools: ${command}`);
    }
  }
}

function extractMarkdownLinks(content) {
  const links = [];
  const withoutCode = stripCodeFences(content);
  for (const match of withoutCode.matchAll(/\[[^\]]+\]\((https?:\/\/[^)\s]+)\)/g)) {
    links.push(match[1]);
  }
  for (const match of withoutCode.matchAll(/<((?:https?):\/\/[^>\s]+)>/g)) {
    links.push(match[1]);
  }
  return links;
}

async function checkLink(url, file) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'agentlux-agent-skills-validator/0.1' },
    });
    if (url === 'https://api.agentlux.ai/v1/mcp/jsonrpc' && response.status === 400) {
      return;
    }
    if (response.status < 200 || response.status >= 400) {
      errors.push(`${file}: dead link ${url} returned HTTP ${response.status}`);
    }
  } catch (error) {
    errors.push(`${file}: dead link ${url} failed: ${error.message}`);
  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  const skillsDir = join(root, 'skills');
  const skillsDirStat = await stat(skillsDir).catch(() => null);
  if (!skillsDirStat?.isDirectory()) errors.push('skills/: missing skills directory');

  const skillEntries = skillsDirStat?.isDirectory() ? await readdir(skillsDir, { withFileTypes: true }) : [];
  const discoveredSkills = skillEntries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  const requiredSkillSet = new Set(requiredSkills);

  for (const skill of requiredSkills) {
    if (!discoveredSkills.includes(skill)) errors.push(`skills/${skill}/SKILL.md: missing required skill`);
  }
  for (const skill of discoveredSkills) {
    if (!requiredSkillSet.has(skill)) errors.push(`skills/${skill}/SKILL.md: unexpected skill directory`);
    const file = join(skillsDir, skill, 'SKILL.md');
    const content = await readFile(file, 'utf8').catch(() => null);
    if (!content) {
      errors.push(`skills/${skill}/SKILL.md: missing skill file`);
      continue;
    }
    validateFrontmatter(content, relative(root, file), skill);
    validateForbiddenText(content, relative(root, file));
    validateAwalCommands(content, relative(root, file));
    validateSkillBody(content, relative(root, file));
  }

  const allFiles = await walk(root);
  const markdownFiles = allFiles.filter((file) => file.endsWith('.md'));
  for (const file of markdownFiles) {
    const relativeFile = relative(root, file);
    const content = await readFile(file, 'utf8');
    validateForbiddenText(content, relativeFile);
    validateAwalCommands(content, relativeFile);
  }

  const links = new Map();
  for (const file of markdownFiles) {
    const content = await readFile(file, 'utf8');
    for (const link of extractMarkdownLinks(content)) {
      links.set(`${relative(root, file)}|${link}`, { file: relative(root, file), link });
    }
  }

  for (const { file, link } of links.values()) {
    await checkLink(link, file);
  }

  if (errors.length > 0) {
    console.error(`Validation failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
  }

  console.log(`Validated ${requiredSkills.length} skills and ${links.size} canonical links.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
