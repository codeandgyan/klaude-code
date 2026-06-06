import blessed from "blessed";
import { COLORS, FOOTER_HEIGHT, PROMPT_LABEL_HEIGHT } from "../theme.js";

export function createChat(screen, { onSubmit, onQuit } = {}) {
  const promptLabel = blessed.text({
    bottom: FOOTER_HEIGHT,
    left: 0,
    width: "100%",
    height: PROMPT_LABEL_HEIGHT,
    tags: true,
    padding: { left: 1 },
    content: `{${COLORS.instructions}-fg}Ask Anything:{/}`,
  });

  const container = blessed.box({
    bottom: 0,
    left: 0,
    width: "100%",
    height: FOOTER_HEIGHT,
    tags: true,
    keys: true,
    border: { type: "line" },
    style: {
      border: { fg: COLORS.chatBox },
    },
  });

  blessed.text({
    parent: container,
    top: 0,
    left: 1,
    height: 1,
    tags: true,
    content: "{bold}>{/} ",
  });

  const input = blessed.textbox({
    parent: container,
    top: 0,
    left: 3,
    right: 1,
    height: FOOTER_HEIGHT - 2,
    inputOnFocus: true,
    keys: true,
    mouse: true,
    tags: true,
    style: {
      fg: "white",
      focus: { fg: "white" },
    },
  });

  const activate = () => {
    if (input._reading) {
      return;
    }
    if (screen.focused === input) {
      input.readInput();
    } else {
      input.focus();
    }
  };

  container.on("click", () => {
    activate();
  });

  container.on("keypress", (_ch, key) => {
    if (key.full === "C-c") return;
    if (input._reading || screen.focused === input) return;
    if (key.name === "enter") {
      activate();
    }
  });

  const bindQuit = (handler) => {
    const onCtrlC = (_ch, key) => {
      if (key.full === "C-c") handler();
    };
    input.on("keypress", onCtrlC);
    container.on("keypress", onCtrlC);
  };

  input.on("submit", (value) => {
    const trimmed = String(value ?? "").trim();
    input.clearValue();
    if (!trimmed) {
      setImmediate(activate);
      return;
    }
    onSubmit?.(trimmed);
    setImmediate(activate);
  });

  if (onQuit) {
    bindQuit(onQuit);
  }

  return {
    container,
    promptLabel,
    input,
    activate,
    focusFooter: activate,
  };
}