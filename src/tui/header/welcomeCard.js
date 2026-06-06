import { COLORS } from "../theme.js";

const INNER = 56;

const claude = `{${COLORS.claude}-fg}`;
const instructions = `{${COLORS.instructions}-fg}`;
const tagClose = "{/}";

function visibleLen(text) {
  return String(text).replace(/\{[^}]*\}/g, "").length;
}

function formatCwd() {
  const cwd = process.cwd();
  const label = cwd.length > INNER - 6 ? `…${cwd.slice(-(INNER - 7))}` : cwd;
  return `${instructions}cwd: ${label}${tagClose}`;
}

function boxLine(content) {
  const pad = Math.max(0, INNER - visibleLen(content));
  return `${claude}│${tagClose} ${content}${" ".repeat(pad)} ${claude}│${tagClose}`;
}

export function createWelcomeCard() {
  const welcomeLine = `${claude}*${tagClose}{white-fg} Welcome to Klaude Code!${tagClose}`;
  const cwdLine = formatCwd();

  const top = `${claude}┌${"─".repeat(INNER + 2)}┐${tagClose}`;
  const bottom = `${claude}└${"─".repeat(INNER + 2)}┘${tagClose}`;

  return [top, boxLine(welcomeLine), boxLine(cwdLine), bottom].join("\n");
}
