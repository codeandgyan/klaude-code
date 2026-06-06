import blessed from "blessed";

import { createHeaderContent } from "./header/index.js";
import { createOutput, SCROLL_KEYS } from "./body/output.js";
import { createToolBox } from "./body/toolBox.js";
import { createChat } from "./footer/chat.js";
import { createStatus } from "./footer/statusBar.js";
import { esc } from "./escape.js";

export function createUI(onSubmit) {
  const screen = blessed.screen({
    smartCSR: true,
    title: "KLAUDE CODE",
    fullUnicode: true,
    ignoreLocked: ["C-c", ...SCROLL_KEYS],
  });

  const headerContent = createHeaderContent();
  const statusRef = { destroy: () => {} };

  const exitApp = () => {
    screen.grabKeys = false;
    statusRef.destroy();
    screen.destroy();
    process.exit(0);
  };

  const {
    container: chat,
    promptLabel,
    input,
    activate,
    focusFooter,
  } = createChat(screen, {
    onSubmit,
    onQuit: exitApp,
  });

  const { pane, appendLog, flushLog, logLine } = createOutput(screen, {
    initialContent: headerContent,
    isTypingInInput: () => Boolean(input._reading),
  });

  const { logToolCall, logToolResult } = createToolBox(logLine);
  const { el: statusLine, status } = createStatus(screen);
  statusRef.destroy = status.destroy;

  const bindQuit = (el) => {
    el.on("keypress", (_ch, key) => {
      if (key.full === "C-c") exitApp();
    });
  };

  screen.append(pane);
  screen.append(statusLine);
  screen.append(promptLabel);
  screen.append(chat);

  screen.key(["C-c"], exitApp);
  bindQuit(screen);
  process.once("SIGINT", exitApp);
  screen.on("resize", () => screen.render());
  screen.render();
  setImmediate(() => activate());

  return {
    logLine,
    appendLog,
    flushLog,
    logToolCall,
    logToolResult,
    esc,
    status,
    activate,
    focusFooter,
  };
}
