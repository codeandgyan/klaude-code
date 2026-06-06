import blessed from "blessed";
import { FOOTER_TOTAL } from "../theme.js";
import { bindLogScroll, SCROLL_KEYS } from "./scroll.js";
import { createLogStream } from "./logStream.js";

export { SCROLL_KEYS };

export function createOutput(
  screen,
  { initialContent = "", isTypingInInput } = {},
) {
  const log = blessed.log({
    top: 0,
    left: 0,
    width: "100%",
    bottom: FOOTER_TOTAL,
    tags: true,
    scrollable: true,
    alwaysScroll: false,
    mouse: true,
    keys: true,
    ignoreKeys: true,
    vi: true,
    scrollbar: {
      ch: " ",
      style: { inverse: true },
    },
    style: { fg: "white" },
    padding: { left: 1, right: 1 },
  });

  if (initialContent) {
    log.setContent(initialContent);
  }

  const { syncStickToBottom, scrollToBottom } = bindLogScroll(screen, log, {
    isTypingInInput,
  });

  const { appendLog, flushLog, logLine } = createLogStream(log, screen, {
    syncStickToBottom,
  });

  return { pane: log, log, appendLog, flushLog, logLine, scrollToBottom };
}
