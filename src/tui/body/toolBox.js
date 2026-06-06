import { esc } from "../escape.js";
import { COLORS } from "../theme.js";

const INNER = 56;

const dim = `{${COLORS.inactive}-fg}`;
const accent = `{${COLORS.claude}-fg}`;
const tagClose = "{/}";

function visibleLen(text) {
  return String(text).replace(/\{[^}]*\}/g, "").length;
}

function wrapPlain(text, width) {
  const lines = [];
  for (const raw of String(text).split("\n")) {
    if (raw.length <= width) {
      lines.push(raw);
      continue;
    }
    for (let i = 0; i < raw.length; i += width) {
      lines.push(raw.slice(i, i + width));
    }
  }
  return lines.length ? lines : [""];
}

function formatJson(value) {
  if (value == null) {
    return "{}";
  }
  if (typeof value === "string") {
    return value;
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
function boxLine(content) {
  const pad = Math.max(0, INNER - visibleLen(content));
  return `${dim}│${tagClose} ${content}${" ".repeat(pad)} ${dim}│${tagClose}`;
}

function boxTop(title) {
  const titleVisible = visibleLen(title);
  const dashes = Math.max(1, INNER - titleVisible - 1);
  return `${dim}┌─ ${title}${"─".repeat(dashes)}┐${tagClose}`;
}

function boxBottom() {
  return `${dim}└${"─".repeat(INNER + 2)}┘${tagClose}`;
}

function renderBox(title, bodyLines) {
  const lines = [boxTop(title), ...bodyLines.map(boxLine), boxBottom()];
  return `${lines.join("\n")}\n`;
}

export function createToolBox(logLine) {
  const logToolCall = (name, args) => {
    const title = `${accent}{bold}Tool: ${esc(name)}${tagClose}${tagClose}`;
    const body = [
      `${dim}Args:${tagClose}`,
      ...wrapPlain(esc(formatJson(args)), INNER - 2).map(
        (line) => `${dim}  ${line}${tagClose}`,
      ),
    ];
    logLine(`\n${renderBox(title, body)}`);
  };

  const logToolResult = (name, result, { error = false } = {}) => {
    const status = error ? "✗" : "✓";
    const statusTag = error ? "{red-fg}" : "{green-fg}";
    const title = `${statusTag}{bold}${status} ${esc(name)}${tagClose}${tagClose}`;
    const body = [
      `${statusTag}Result:${tagClose}`,
      ...wrapPlain(esc(formatJson(result)), INNER - 2).map(
        (line) => `${statusTag}  ${line}${tagClose}`,
      ),
    ];
    logLine(renderBox(title, body));
  };

  return { logToolCall, logToolResult };
}
