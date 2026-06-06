import { buildSystemPrompt } from "./systemPrompt.js";
import { getProjectContext } from "./context.js";
import { createUI } from "./tui/index.js";
import { chat } from "./chat.js";

const projectContext = getProjectContext();

const messages = [
  {
    role: "system",
    content: buildSystemPrompt(projectContext),
  },
];

const {
  appendLog,
  flushLog,
  logLine,
  logToolCall,
  logToolResult,
  status,
  activate,
} = createUI(async (prompt) => {
  logLine(`\n> ${prompt}`);

  status.start();

  messages.push({
    role: "user",
    content: prompt,
  });

  try {
    await chat(messages, {
      onToken: (token) => {
        appendLog(token);
      },

      onStreamDelta: (chunk) => {
        status.addTokens(chunk);
      },

      onUsage: (usage) => {
        status.addUsage(usage);
      },

      onToolCall: (name, args) => {
        logToolCall(name, args);
      },

      onToolResult: (name, result, meta) => {
        logToolResult(name, result, meta);
      },
    });

    status.succeed();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logLine(`\n{red-fg}Error: ${message}{/}`);
    status.fail();
  } finally {
    appendLog("\n");

    flushLog();

    setImmediate(() => activate());
  }
});
