import { createCodeBlockFormatter } from "./format.js";
import { isAtBottom } from "./scroll.js";

const FLUSH_MS = 40;

export function createLogStream(log, screen, { syncStickToBottom } = {}) {
    let buffer = "";
    let flushTimer = null;
    const formatter = createCodeBlockFormatter();
  
    const appendFormatted = (text) => {
      if (!text) {
        return;
      }
  
      syncStickToBottom?.();
      const stickToBottom = !log._userScrolled;
      const savedBase = stickToBottom ? null : log.childBase;
  
      log.setContent((log.content || "") + text);
  
      if (stickToBottom) {
        return;
      }
  
      setImmediate(() => {
        log._userScrolled = true;
        if (savedBase != null) {
          log.childBase = Math.min(savedBase, log.baseLimit ?? savedBase);
        }
        screen.render();
      });
    };
  
    const flushToLog = () => {
      if (!buffer) {
        flushTimer = null;
        return;
      }
  
      const text = buffer;
      buffer = "";
      flushTimer = null;
  
      appendFormatted(formatter.format(text));
    };
  
    const scheduleFlush = () => {
      if (flushTimer != null) {
        return;
      }
      flushTimer = setTimeout(flushToLog, FLUSH_MS);
    };
  
    const appendLog = (text) => {
      buffer += String(text);
      scheduleFlush();
    };
  
    const flushLog = () => {
      if (flushTimer != null) {
        clearTimeout(flushTimer);
        flushTimer = null;
      }
      flushToLog();
      appendFormatted(formatter.flush());
    };
  
    const logLine = (text) => {
      if (flushTimer != null) {
        clearTimeout(flushTimer);
        flushTimer = null;
      }
      if (buffer) {
        flushToLog();
      }
  
      const line = String(text);
      appendFormatted(line.endsWith("\n") ? line : `${line}\n`);
    };
  
    return { appendLog, flushLog, logLine };
  }
  
  export { isAtBottom };